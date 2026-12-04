
export const PUZZLES = [

    [
        {
            title: "Terminal 01",
            question: "What number comes next? 2, 4, 8, 16, __",
            hint: "Each number is multiplied by 2.",
            answers: ["32"]
        },

        {
            title: "Terminal 02",
            question: "If A = 1, B = 2, C = 3, what is the value of CODE?",
            hint: "Add the letter positions: C + O + D + E.",
            answers: ["27"]
        },

        {
            title: "Terminal 03",
            question: "A code has 3 digits: 1, 2 and 3. How many different arrangements are possible?",
            hint: "There are 3! arrangements.",
            answers: ["6"]
        }
    ],

    [
        {
            title: "Core Node 01",
            question: "Find the missing number: 3, 6, 12, 24, __",
            hint: "The sequence doubles each time.",
            answers: ["48"]
        },

        {
            title: "Core Node 02",
            question: "Calculate: 5 + (3 × 4) − 2 = ?",
            hint: "Do multiplication before addition and subtraction.",
            answers: ["15"]
        },

        {
            title: "Core Node 03",
            question: "Binary code 1010 represents which decimal number?",
            hint: "Binary place values: 8, 4, 2, 1.",
            answers: ["10"]
        }
    ]

];

export function checkAnswer(level, puzzle, input) {

    return PUZZLES[level][puzzle].answers.some(
        answer => answer.toLowerCase() === input.trim().toLowerCase()
    );

}
