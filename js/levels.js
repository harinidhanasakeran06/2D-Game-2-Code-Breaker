
export const LEVELS = [

    {
        id: 1,
        name: "Training Deck",
        description: "Find and unlock all three terminals. There is no time limit.",
        timeLimit: 0,

        playerStart: { x: 75, y: 265 },

        exit: { x: 885, y: 265, w: 42, h: 70 },

        walls: [
            { x: 0, y: 0, w: 960, h: 18 },
            { x: 0, y: 522, w: 960, h: 18 },
            { x: 0, y: 0, w: 18, h: 540 },
            { x: 942, y: 0, w: 18, h: 540 },
            { x: 250, y: 90, w: 32, h: 115 },
            { x: 460, y: 335, w: 32, h: 115 },
            { x: 680, y: 90, w: 32, h: 115 }
        ],

        terminals: [
            { id: 0, x: 170, y: 110, name: "Terminal 01" },
            { id: 1, x: 500, y: 130, name: "Terminal 02" },
            { id: 2, x: 740, y: 390, name: "Terminal 03" }
        ]
    },

    {
        id: 2,
        name: "Shifting Core",
        description: "Unlock all terminals before the 90-second security timer expires.",
        timeLimit: 90,

        playerStart: { x: 75, y: 265 },

        exit: { x: 885, y: 265, w: 42, h: 70 },

        walls: [
            { x: 0, y: 0, w: 960, h: 18 },
            { x: 0, y: 522, w: 960, h: 18 },
            { x: 0, y: 0, w: 18, h: 540 },
            { x: 942, y: 0, w: 18, h: 540 },
            { x: 270, y: 65, w: 28, h: 150 },
            { x: 480, y: 325, w: 28, h: 150 },
            { x: 690, y: 65, w: 28, h: 150 }
        ],

        terminals: [
            { id: 0, x: 160, y: 390, name: "Core Node 01" },
            { id: 1, x: 500, y: 105, name: "Core Node 02" },
            { id: 2, x: 770, y: 390, name: "Core Node 03" }
        ],

        movingBarriers: [
            {
                x: 360, y: 115,
                w: 18, h: 100,
                minY: 75, maxY: 250,
                speed: 1.25,
                direction: 1
            },
            {
                x: 610, y: 315,
                w: 18, h: 100,
                minY: 275, maxY: 450,
                speed: 1.5,
                direction: -1
            }
        ]
    }

];
