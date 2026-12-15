export interface GearItem {
    label: string
    name: string
    link?: string
}

export interface GearSection {
    title: string
    items: GearItem[]
}

export const gear: GearSection[] = [
    {
        title: 'Basses',
        items: [
            { label: 'Growl', name: 'Rickenbacker 4003' },
            { label: 'Clank', name: 'Squier VM Jaguar' },
            { label: 'Thump', name: 'Squier Paranormal' },
            { label: 'Short', name: 'Squier Mustang' },
            { label: 'Violin', name: 'Hofner Ignition Pro' },
            { label: 'Fiver', name: 'Ibanez SR405' },
        ],
    },
    {
        title: 'Amp',
        items: [
            { label: 'Head', name: 'Ampeg PF-500' },
            { label: 'Cab 1', name: 'Ampeg PF-115HE' },
            { label: 'Cab 2', name: 'GK Backline 410' },
        ],
    },
    {
        title: 'Pedals',
        items: [
            { label: 'Tuner', name: 'PolyTune 3' },
            { label: 'Comp', name: 'SD Studio Bass' },
            { label: 'Octave', name: 'Pico POG' },
            { label: 'Wah', name: '105Q Bass Wah' },
            {
                label: 'Fuzz',
                name: '5S Audio Arlington Fuzz',
                link: 'https://reverb.com/shop/5saudio',
            },
            { label: 'Fuzz', name: 'Sovtek Big Muff' },
            {
                label: 'Drive',
                name: 'Current: MXR Dookie Drive. Soon...Bass Soul Food?',
            },
            { label: 'EQ', name: 'Boss GEB-7' },
            { label: 'Chorus', name: 'Ampeg Liquifier' },
            { label: 'Volume', name: 'Volume (X) Mini' },
            { label: 'Delay', name: 'NONE. Soon...EHX Canyon?' },
            { label: 'DI', name: 'SansAmp Para Driver' },
        ],
    },
    {
        title: 'Home',
        items: [
            { label: 'Interface', name: 'Scarlett 18i8' },
            { label: 'DAW', name: 'Reaper' },
            { label: 'Monitors', name: 'Quad 12L' },
            { label: 'Drums', name: 'Roland TD-17' },
        ],
    },
]
