export const level7 = {
    grid: [
        "<                                                              >",
        "<                                                              >",
        "<                                                              >",
        "<                                                              >",
        "<                                                             D>",
        "<                                                           XXX>",
        "<                                                              >",
        "<                                      C   C                   >",
        "<                                                              >",
        "<                                    MMMMMM                    >",
        "<                                                              >",
        "<                                                              >",
        "<                                                              >",
        "<           C                                                  >",
        "<         XXXXX                                                >",
        "<                                                              >",
        "<                                                              >",
        "<                                                  GF  C       >",
        "<                                                XXXXXXX       >",
        "<                                                              >",
        "<                                                              >",
        "<                                                              >",
        "<      C   S   G                                               >",
        "<    XXXXXXXXXXXXX                                             >",
        "<                                                              >",
        "<                                                              >",
        "<                                                              >",
        "<                                                       C      >",
        "<                                                     XXXX     >",
        "<                                                              >",
        "<                                                              >",
        "<                                                              >",
        "<                                                              >",
        "<   P                                                          >",
        "<                        MMMMMM              G                 >",
        "XXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX"
    ],
    hints: [],
    movingPlatforms: [
        // 1. THE VERTICAL ELEVATOR
        // Notice the startRow is 10 (the top of the shaft).
        // Because startingDirection is -1, it mathematically spawns at the 
        // bottom (row 34) and immediately starts moving UP!
        {
            startRow: 10,
            startCol: 24,
            width: 6,
            height: 1,
            distance: 384, // 24 tiles * 16px (Moves from Row 34 up to Row 10)
            speed: 50,
            isHorizontal: false, // It's an elevator!
            startingDirection: -1,
        },
        // 2. THE HORIZONTAL TRAM
        // Waits at the top for the player to jump onto it, then carries them to the door.
        {
            startRow: 9,
            startCol: 36,
            width: 6,
            height: 1,
            distance: 240, // Moves 15 tiles to the right
            speed: 75,
            isHorizontal: true,
            startingDirection: 1,
        }
    ]
};