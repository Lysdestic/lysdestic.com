---
title: 'Getting a Hapaw Pet Fountain into Home Assistant'
description: 'Local control of a Tuya-based Hapaw P006 fountain with Tuya Local: a custom device config, and a way to keep it through updates.'
date: 2026-12-14
tags: ['homelab', 'home assistant', 'how-to']
draft: true
---

<!-- Draft: not published until `draft: true` is removed (or set to false). -->

## The fountain

We've gone through several water fountains for the cats, and after some (unfortunately effective) social media marketing, I picked a new one: a [Hapaw P006](https://www.amazon.com/dp/B0HHHF6YM6). It's a 4 L "water-changing" fountain rather than a filter fountain. Clean water goes in a top-fill tank, and every 24 or 48 hours (or whenever you tell it to) it drains the bowl into a 3.5 L wastewater tank underneath and refills it with fresh water.

Believe it or not, the water changing (as opposed to recirculating) was only a secondary reason I bought it. The main draw was the off-chance it would work locally with Home Assistant.

It comes with its own app, but some light sleuthing before buying told me it was Tuya-based. Since I wanted it in Home Assistant, that was good news: it meant I could set it up without depending on anyone's cloud.

## Why local control

Local control means:

- Home Assistant talks to the fountain directly, with no cloud round trip.
- It keeps working if the vendor's servers go away.
- Once it's set up, you can block the fountain from the internet entirely.

Once it arrived, the fountain's MAC address confirmed it: it starts with `D0:82:EB`, which belongs to Tuya. So the Hapaw app is Tuya's platform with a different logo on it, and Tuya devices can be controlled directly over your LAN once you have the device's local key.

## Getting the device keys

The local key only shows up for devices on a Tuya Smart or Smart Life account, not on a rebranded app's account. So the first step was moving the fountain over:

1. Remove the fountain in the Hapaw app. It dropped straight back into pairing mode.
2. Add it in Tuya Smart (or Smart Life) on 2.4 GHz Wi-Fi.
3. Reserve its IP address in the router, so Home Assistant always finds it at the same place.

Then I installed [Tuya Local](https://github.com/make-all/tuya-local) from HACS. Its setup flow can log in to your Smart Life / Tuya Smart account with a QR code and fill in the device ID and local key for you, which saves a trip to Tuya's developer portal.

One more thing it needs is the protocol version, and auto-detection didn't find it on my network. Asking the fountain directly with [tinytuya](https://github.com/jasonacox/tinytuya) at each version settled it: the version that answers with data is the right one. Mine is 3.5.

Keep the key private. Anyone with it on your network can control the device. Also, re-pairing the fountain generates a new key, so after any reset you'll need to fetch it again.

## Tuya Local config

Tuya Local recognizes devices by matching what they report against its library of device configs. It had a config for Hapaw's older P002 fountain, but not for the P006, so it offered a "best match" of an LED strip, which would have given me a light switch that turns the pump on and off.

So I wrote a config. The fountain reports seven data points (DPs) locally. To work out what each one does, I changed one setting in the app at a time and watched which value changed:

| DP  | What it is                                                              |
| --- | ----------------------------------------------------------------------- |
| 1   | "Master switch" in Tuya's data model; does nothing visible on this unit |
| 2   | Activation mode: always on, or motion-activated                         |
| 102 | Water change interval: 24 h or 48 h                                     |
| 104 | Wastewater tank: OK or full                                             |
| 105 | Clean water tank: OK or low                                             |
| 106 | Change water now                                                        |
| 108 | Clean tank in place                                                     |

Here's the config. Save it as `hapaw_p006_petfountain.yaml` in `config/custom_components/tuya_local/devices/`, restart Home Assistant, and add the fountain in Tuya Local. It shows up as "Water-changing pet fountain".

```yaml
name: Water-changing pet fountain
products:
  - id: yazhx2xyozyvtwey
    manufacturer: Hapaw
    model: P006
entities:
  - entity: switch
    name: Power
    icon: "mdi:paw"
    category: config
    hidden: true
    dps:
      - id: 1
        type: boolean
        name: switch
  - entity: select
    translation_key: activation_mode
    category: config
    dps:
      - id: 2
        type: string
        name: option
        mapping:
          - dps_val: normal
            value: normal
          - dps_val: pir
            value: motion
  - entity: select
    name: Water change interval
    icon: "mdi:water-sync"
    category: config
    dps:
      - id: 102
        type: string
        name: option
        mapping:
          - dps_val: "24"
            value: "24h"
          - dps_val: "48"
            value: "48h"
  - entity: binary_sensor
    name: Wastewater tank
    translation_key: tank_full
    dps:
      - id: 104
        type: string
        name: sensor
        mapping:
          - dps_val: man
            value: true
          - dps_val: bu_man
            value: false
  - entity: binary_sensor
    name: Clean water tank
    translation_key: tank_empty
    dps:
      - id: 105
        type: string
        name: sensor
        mapping:
          - dps_val: low
            value: true
          - dps_val: high
            value: false
  - entity: button
    name: Change water
    icon: "mdi:water-sync"
    dps:
      - id: 106
        type: boolean
        name: button
  - entity: binary_sensor
    name: Clean tank removed
    class: problem
    dps:
      - id: 108
        type: string
        name: sensor
        mapping:
          - dps_val: "ON"
            value: false
          - value: true
```

The product ID (`yazhx2xyozyvtwey`) is how Tuya Local recognizes the device. If yours reports a different one, the config won't be offered automatically.

## Surviving Tuya Local updates

The catch with a custom config: **HACS replaces the whole Tuya Local folder on every update.** The file disappears, and the fountain goes unavailable after the next update. The real fix is getting the config included upstream, but new-device submissions there were paused when I wrote this.

So I keep a master copy outside the integration's folder, in `config/tuya_local_custom/`, and have Home Assistant put it back on startup. This package adds a shell command and an automation:

```yaml
shell_command:
  restore_tuya_local_custom: >-
    for f in /config/tuya_local_custom/*.yaml; do
    d=/config/custom_components/tuya_local/devices/$(basename "$f");
    [ -f "$d" ] || { cp "$f" "$d" && echo "restored $(basename "$f")"; };
    done; true

automation:
  - id: tuya_local_custom_restore
    alias: Tuya Local - restore custom device configs
    mode: single
    triggers:
      - trigger: homeassistant
        event: start
    actions:
      - action: shell_command.restore_tuya_local_custom
        response_variable: result
      - if:
          - condition: template
            value_template: "{{ 'restored' in result.stdout }}"
        then:
          - action: persistent_notification.create
            data:
              title: Tuya Local
              message: "Custom device config restored after update: {{ result.stdout }}"
          - action: homeassistant.reload_config_entry
            target:
              device_id: "{{ device_id('HAPAW Cat Fountain') }}"
```

On every Home Assistant start:

- **If the file is still in place** (a normal restart), it does nothing.
- **If an update wiped it**, it copies the file back, posts a notification saying so, and reloads the fountain.

To use it, save it as a file in your `packages` folder. That only works if packages are enabled in `configuration.yaml`:

```yaml
homeassistant:
  packages: !include_dir_named packages
```

Change `HAPAW Cat Fountain` in the reload step to your fountain's device name. The reload targets the device rather than its entities on purpose: when the config file is missing at startup the fountain fails to set up, so its entities never load, but the device itself is still there to find. I tested this by deleting the file and restarting; the fountain came back on its own.

## What you get in Home Assistant

- **Activation mode:** always on, or motion
- **Water change interval:** 24 h or 48 h
- **Change water** button
- **Clean water tank:** OK / low
- **Wastewater tank:** OK / full
- **Clean tank removed:** problem sensor

A few things I found while testing:

- **Wastewater full is only checked when a drain starts.** I filled the waste tank by hand until it overflowed, and it still said OK until I triggered a water change. In normal use the tank only fills from drains, so it works out, but it won't notice water you pour in yourself.
- **Clean water low** and **tank removed** update right away.
- The fountain has a backup battery, but it doesn't report battery level locally.

## Next up

The point of all this is to not find out from a cat that the fountain is empty. Alerts for low clean water, a full wastewater tank and a missing clean tank are next, and they'll get a post of their own.
