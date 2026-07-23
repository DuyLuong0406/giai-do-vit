import { _decorator, Component, Node, serializeTag } from 'cc';
const { ccclass, property,  } = _decorator;

@ccclass('SerializableDictionary')
export class SerializableDictionary<Tkey, Tvalue> extends Map<Tkey, Tvalue>
{
   
}

