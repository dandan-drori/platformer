export const level4 = {
    grid: [
        "<                                                              >",
        "<                                                              >",
        "<                                                              >",
        "<                                 S  C  S  C  S           D    >",
        "<                              XXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX>",
        "<                                                              >",
        "<                                                              >",
        "<                   S   C                                      >",
        "<                 XXXXXXXXXXXXX                                >",
        "<                                                              >",
        "<                                     C                        >",
        "<                                                              >",
        "<                                                              >",
        "<     S  C                                                     >",
        "<   XXXXXXXXXXX                                                >",
        "<                                                              >",
        "<     P                                                        >",
        "<                                                              >",
        "<                             C   S   C   S    C               >",
        "<                       XXXXXXXXXXXXXXXXXXXXXXXXXXXXXX         >",
        "<                                                              >",
        "<                                                              >",
        "<                                                              >",
        "<                                                              >",
        "<                                                              >",
        "<                                                              >",
        "<                                                              >",
        "<                             C                                >",
        "<                                                              >",
        "<                                                              >",
        "<                                                        C     >",
        "<                                                   XXXXXXXXXX >",
        "<                                                              >",
        "<                                                              >",
        "<                     C   S   C   S   C                        >",
        "XXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX"
    ],
    hints: [
        {
            id: 'wall_jump',
            targetCol: 62,  // The grid X of your wall
            targetRow: 25,  // The grid Y of your wall
            text: "Jump on the wall to start sliding\nJump again to launch in the other direction",
            direction: 'right' // Meaning the hint box is to the left, pointing right AT the wall
        }
    ]
};
