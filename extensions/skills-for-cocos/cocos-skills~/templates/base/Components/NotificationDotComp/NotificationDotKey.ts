export enum NotificationDotKey {
    ON_CHANGE_ACTIVE_DOT = 'ON_CHANGE_ACTIVE_DOT',
}

export enum NotificationDotType {
    NONE = 0,

    // Quest Tab
    QUEST = 1,
    ACHIEVEMENT = 2,

    // Bag Tab
    SLOTS = 3,
    SLOTS_UNLOCKED = 4,

    // Shop Tab
    PACKAGE_RECEIVED = 6,
    PACKAGE = 7,

    // Wallet Tab
    SWAP_MINE = 8,
    SWAP_TOKEN = 9,

    // Other
    TX_SUCCESS = 10,
    NEWS = 11,
    BANNER = 12,
    SPECIAL_PVP = 13
}
