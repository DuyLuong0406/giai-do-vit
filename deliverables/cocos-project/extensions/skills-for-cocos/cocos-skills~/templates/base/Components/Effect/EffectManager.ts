import { _decorator, Component, director, instantiate, Node, NodePool, UITransform } from 'cc';
const { ccclass, property } = _decorator;

import EffectInstance from "./EffectInstance";
import ResourceManager from '../../Common/ResourceManager';
import { CustomEffectRootData } from './EffectDefinition';

@ccclass('EffectManager')
export default class EffectManager extends Component 
{
      private static _instance: EffectManager = null;
      public static get instance(): EffectManager {
            return EffectManager._instance;
      }

      @property(Node)
      EffectRoot: Node | null = null;

      @property([CustomEffectRootData])
      CustomEffectRoots: CustomEffectRootData[] = [];

      itemPools: Map<string, NodePool> = new Map<string, NodePool>();
      effects: Map<string, EffectInstance> = new Map<string, EffectInstance>();

      private _currentEffect: EffectInstance = null;
      private _currentEffectName: string = "";

      onLoad() {
            this.createInstance();
      }

      private createInstance() 
      {
            if (EffectManager.instance != null && EffectManager.instance != this) {
                  this.destroy();
                  return;
            }
            EffectManager._instance = this;

            if (!director.isPersistRootNode(this.node)) {
                  director.addPersistRootNode(this.node);
            }
      }
      protected onDestroy(): void 
      {
            delete EffectManager._instance;
            EffectManager._instance = null;
      }

      public closeEffect(type: typeof EffectInstance, name: string) 
      {
            let self = EffectManager._instance;
            let effect = self.effects.get(name);
            if(effect) effect.closeEffect();
      }

      public openEffect(type: typeof EffectInstance, name: string, data?: any, onComplete: (instance: EffectInstance) => void = null, parent?: Node, zIndex?: number) {
            let self = EffectManager._instance;
            parent = parent ? parent : self.EffectRoot;
            if (name == self._currentEffectName && self._currentEffect && self._currentEffect.node) 
            {
                  if (onComplete) onComplete(self._currentEffect);
                        return;
            }

            let parentEffect = parent.getChildByName(name);
            if (!parentEffect) 
            {
                  parentEffect = new Node(name);
                  parentEffect.addComponent(UITransform);
                  parent.addChild(parentEffect);
                  if (zIndex) parentEffect.setPosition(parentEffect.position.x, parentEffect.position.y, zIndex);
            }

            self._currentEffectName = name;
            self.getEffectInstance(
                  type,
                  name,
                  (instance) => 
                  {
                        if (name == self._currentEffectName && self._currentEffect && self._currentEffect.node) 
                        {
                              if (onComplete) onComplete(self._currentEffect);
                                    return;
                        }
                        this._currentEffect = instance;
                        instance.openEffect(data, () => 
                        {
                              self.effects.delete(name);
                              this.putPool(name, instance.node);
                              self._currentEffect = null;
                              self._currentEffectName = "";
                        });
                        self.effects.set(name,instance);
                        if (onComplete) onComplete(instance);
                  },
                  parentEffect
            );
      }

      public openEffects(type: typeof EffectInstance, name: string, data?: any, onComplete: (instance: EffectInstance) => void = null, parent?: Node, zIndex?: number) {
            let self = EffectManager._instance;
            parent = parent ? parent : self.EffectRoot;
            
            let parentEffect = parent.getChildByName(name);
            if (!parentEffect) 
            {
                  parentEffect = new Node(name);
                  parentEffect.addComponent(UITransform);
                  parent.addChild(parentEffect);
                  if (zIndex) parentEffect.setPosition(parentEffect.position.x, parentEffect.position.y, zIndex);
            }

            self.getEffectInstance(
                  type,
                  name,
                  (instance) => 
                  {
                        instance.openEffect(data, () => {
                              self.effects.delete(name);
                              this.putPool(name, instance.node);
                        });
                        self.effects.set(name,instance);
                        if (onComplete) onComplete(instance);
                  },
                  parentEffect
            );
      }

      getEffectInstance(type: typeof EffectInstance, poolKey: string, callBack: (t: EffectInstance) => void, parent: Node | null = null) {
            let node = this.getPool(poolKey);
            let newItem: EffectInstance;
            if (node != null) {
                  parent?.addChild(node);
                  newItem = node.getComponent(type);
                  callBack(newItem);
            } else {
                  this.loadEffectPrefab(type, poolKey, callBack, parent);
            }
      }

      private loadEffectPrefab(type: typeof EffectInstance, name: string, onComplete: (instance: EffectInstance) => void, parent: Node | null = null) {
            ResourceManager.loadPrefab("Prefabs/Effects/" + name, (prefab) => {
                  const newNode = instantiate(prefab) as unknown as Node;
                  const instance = newNode.getComponent(type);
                  parent.addChild(newNode);
                  onComplete(instance);
            });
      }

      getPool(key: string): Node {
            if (this.itemPools.has(key)) {
                  let pool = this.itemPools.get(key);
                  if (pool.size() > 0) {
                        let node = pool.get();
                        this.itemPools.set(key, pool);
                        return node;
                  }
            }
            return null;
      }

      putPool(key: string, node: Node) {
            let pool = new NodePool();
            if (this.itemPools.has(key)) {
                  pool = this.itemPools.get(key);
            }
            pool.put(node);
            this.itemPools.set(key, pool);
      }
}