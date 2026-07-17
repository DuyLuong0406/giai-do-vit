import { _decorator, Enum, Node } from "cc";
const { ccclass, property } = _decorator;

export class PopupName {
    // Common
    public static Profile: string = "ProfilePopup"; //Preload
    public static Setting: string = "SettingPopup"; //Preload
    public static Shop: string = "ShopPopup"; //Preload
    public static LeaderBoardPopup: string = "LeaderBoardPopup"; //Preload
    public static Banner: string = "BannerPopup";
    public static Inventory: string = "InventoryPopup";

    // Notice
    public static GameNotice: string = "GameNoticePopup"; //Preload
    public static GameConfirm: string = "GameConfirmPopup"; //Preload
    public static GameWaring: string = "GameWarningPopup"; //Preload
    public static Announce: string = "AnnouncePopup"; //Preload

    // Custom
    // Pre-register
    public static EarlyBird: string = "EarlyBirdPopup";
    public static Deposit: string = "DepositPopup";
    public static Withdraw: string = "WithdrawPopup";

    // Main Game
    public static Upgrade: string = "UpgradePopup"; //Preload
    public static Quest: string = "QuestPopup"; //Preload
    public static Friends: string = "FriendsPopup"; //Preload
    public static Reward: string = "RewardPopup"; //Preload
}

export enum PopupTypeKey {
    DEFAULT = 0,
    NOTICE = 1,
    SETTING = 2,
    BANNER = 3,
    REWARD = 4,
    TUTORIAL = 5
}

export enum PopupGenType {
    DEFAULT = 0,
    ONCE = 1,
    MULTI = 2
}

@ccclass('CustomPopupRootData')
export class CustomPopupRootData {
    @property({
        type: Enum(PopupTypeKey)
    })
    popupTypeKey: PopupTypeKey = PopupTypeKey.DEFAULT;

    @property(Node)
    popupRoot: Node = null;
}

