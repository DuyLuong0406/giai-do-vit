import { _decorator, Component, Node, log, director, instantiate, Vec2, Vec3, Tween, CCString, CCBoolean } from 'cc';
const { ccclass, property } = _decorator;

import PopupInstance from "./PopupInstance";
import ResourceManager from '../../Common/ResourceManager';
import { CustomPopupRootData, PopupGenType, PopupName, PopupTypeKey } from './PopupDefinition';
@ccclass('PopupPrefabs')
export class PopupPrefabs {
    @property(CCString)
    public popupName: string = "";
    @property(PopupInstance)
    public popupPrefab: PopupInstance = null;
}

@ccclass('PopupManager')
export default class PopupManager extends Component {
    private static _instance: PopupManager = null;
    public static get instance(): PopupManager {
        return PopupManager._instance;
    }

    @property(Node)
    popupRoot: Node | null = null;

    @property(CCBoolean)
    isPersist: boolean = true;

    @property([CustomPopupRootData])
    customPopupRootData: CustomPopupRootData[] = [];

    private _popupInstances: Map<string, PopupInstance> = new Map<string, PopupInstance>();
    private _popupOnceGroup: Map<string, PopupInstance> = new Map<string, PopupInstance>();
    private _currentPopup: PopupInstance = null;
    private _currentPopupName: string = "";

    onLoad() {
        this.createInstance();
    }

    private createInstance() {
        if (PopupManager.instance != null) {
            if (this.isPersist) {
                if (PopupManager.instance != this) {
                    this.node.destroy();
                    return;
                }
            }
            else {
                PopupManager.instance.node.destroy();
                PopupManager._instance = null;
            }
        }
        PopupManager._instance = this;
        PopupManager.instance.createPopupInstanceMap();

        if (this.isPersist && !director.isPersistRootNode(this.node)) {
            director.addPersistRootNode(this.node);
        }
    }

    private createPopupInstanceMap() {
        const childComps = this.node.getComponentsInChildren(PopupInstance);
        childComps.forEach((comp) => {
            this._popupInstances.set(comp.node.name, comp);
            if(comp.popupGenType == PopupGenType.ONCE)
            {
                this._popupOnceGroup.set(comp.node.name, comp);
            }
            log("createPopupInstanceMap", comp.node.name, comp.PopupName);
        });
    }

    protected onDestroy(): void {
        delete PopupManager._instance;
        PopupManager._instance = null;
    }

    public closePopup(type: typeof PopupInstance, name: string) {
        const self = PopupManager._instance;
        self.getPopupInstance(type, name, (instance) => {
            instance.closeInstance();
            if (self._currentPopupName == instance.PopupName) {
                self._currentPopup = null;
                self._currentPopupName = "";
            }
        });
    }

    public closeCurrentPopup() {
        if (this._currentPopup == null || this._currentPopupName == "") return;
        const self = PopupManager._instance;
        if (self._popupInstances.has(self._currentPopupName)) {
            const popup = self._popupInstances.get(self._currentPopupName);
            popup.closeInstance();
            self._currentPopup = null;
            self._currentPopupName = "";
        }
    }

    public getCurrentPopupName() {
        return this._currentPopupName;
    }

    public openPopup(
        type: typeof PopupInstance,
        name: string,
        data = null,
        onComplete: (instance: PopupInstance) => void = null,
        parent: Node | null = null
    ) {
        const self = PopupManager._instance;
        if(name == self._currentPopupName && 
            self._currentPopup &&
            self._currentPopup.node && 
            self._currentPopup.popupGenType != PopupGenType.MULTI
        ) 
        {
            if (onComplete) onComplete(self._currentPopup);
            return;
        }
        self._currentPopupName = name;
        self.getPopupInstance(
            type,
            name,
            (instance) => 
            {
                if(instance.popupGenType == PopupGenType.MULTI)
                {
                    self._currentPopupName = "";
                    instance._closeDone = () =>
                    {
                        instance.node.removeFromParent();
                        instance.node.destroy();
                    }
                }
                else
                {
                    self._currentPopup = instance;
                    if(instance.popupGenType == PopupGenType.ONCE)
                    {
                        self._popupOnceGroup.forEach((comp, key) => {
                            if(key != name) comp.closeInstance();
                        })
                    }
                }
                
                instance.open(data);
                instance._close = () => 
                {
                    if(instance.popupGenType != PopupGenType.MULTI)
                    {
                        self._currentPopup = null;
                        self._currentPopupName = "";
                        instance.node.removeFromParent();
                        self.node.addChild(instance.node);
                    }
                };

                if(onComplete) onComplete(self._currentPopup);
            },
            parent
        );
    }

    private getPopupInstance(type: typeof PopupInstance, name: string, onComplete: (instance: PopupInstance) => void, parent: Node = null) {
        const self = PopupManager._instance;
        if (self._popupInstances.has(name)) 
        {
            const popup = self._popupInstances.get(name);
            const _parent = parent != null ? parent : self.getPopupCustomRoot(popup.popupType);
            if(popup.popupGenType == PopupGenType.MULTI)
            {
                const newNode = instantiate(popup.node);
                const comp = newNode.getComponent(type);
                _parent.addChild(newNode);
                onComplete(comp);
                return;
            }

            popup.node.removeFromParent();
            _parent.addChild(popup.node);
            onComplete(popup);
        }
        else 
        {
            this.loadPopUpPrefab(type, name, onComplete, parent);
        }
    }

    private loadPopUpPrefab(type: typeof PopupInstance, name: string, onComplete: (instance: PopupInstance) => void, parent: Node | null = null) {
        const self = PopupManager._instance;
        ResourceManager.loadPrefab("Prefabs/Popups/" + name, (prefab) => {
            const newNode = (instantiate(prefab) as unknown) as Node;
            const instance = newNode.getComponent(type);
            const _parent = parent != null ? parent : self.getPopupCustomRoot(instance?.popupType);
            _parent.addChild(newNode);
            if(instance.popupGenType != PopupGenType.MULTI)
            {
                self._popupInstances.set(name, instance);
                if(instance.popupGenType == PopupGenType.ONCE)
                {
                    self._popupOnceGroup.set(name, instance);
                }
            }
                
            onComplete(instance);
        });
    }

    // Your Custom Function Here
    public getPopupCustomRoot(type: PopupTypeKey): Node {
        const self = PopupManager._instance;
        for (let index = 0; index < self.customPopupRootData.length; index++) {
            const element = self.customPopupRootData[index];
            if (element.popupTypeKey == type)
                return element.popupRoot;
        }
        return self.popupRoot;
    }

    // Game-specific convenience wrappers (openWarningPopup, openConfirmPopup, ...)
    // live in the game, not in Base — each game subclasses PopupInstance and calls
    // openPopup(MyPopup, PopupName.X, data) with its own popup classes + data types.
}