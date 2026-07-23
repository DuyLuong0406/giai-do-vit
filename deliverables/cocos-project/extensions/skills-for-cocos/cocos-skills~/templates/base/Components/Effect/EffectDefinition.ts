import { _decorator, Enum, Node } from 'cc';
const { ccclass, property } = _decorator;

export class EffectName
{
    public static CoinEffect: string = "CoinEffect";
}

export enum EffectTypeKey
{
    DEFAULT = 0,
}

@ccclass('CustomEffectRootData')
export class CustomEffectRootData {
    @property({
        type: Enum(EffectTypeKey)
    })
    effectTypeKey: EffectTypeKey = EffectTypeKey.DEFAULT;
    
    @property(Node)
    effectRoot: Node = null;
}
