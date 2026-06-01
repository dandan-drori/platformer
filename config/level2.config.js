import { HintTriggerTypes } from '../constants/hint-trigger-types.js';

export const level2 = {
    grid: [
        "<                                                              >",
        "<                                                              >",
        "<                                                              >",
        "<                                                              >",
        "<                                                              >",
        "<                                                              >",
        "<                                                              >",
        "<                                                              >",
        "<                                                              >",
        "<                                                              >",
        "<                                                              >",
        "<                                                              >",
        "<                                                              >",
        "<                                                              >",
        "<                                                              >",
        "<                                                              >",
        "<                                                              >",
        "<                                                              >",
        "<                                                              >",
        "<                                                              >",
        "<                                                              >",
        "<                                                              >",
        "<                                                              >",
        "<                                                              >",
        "<                                                              >",
        "<                                                              >",
        "<                            C                                 >",
        "<                                                              >",
        "<                       XXXXXXXXXXX                            >",
        "<                                                              >",
        "<   P                                                          >",
        "<                                                              >",
        "<                                                              >",
        "<                                                              >",
        "<                                                        D     >",
        "XXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX"
    ],
    hints: [
        {
            id: 'intro_coin',
            targetCol: 29,
            targetRow: 25,
            text: "This is a Gem.\nCollect all the Gems to open the door!",
            triggerType: HintTriggerTypes.COLLECT,
        }
    ]
}
