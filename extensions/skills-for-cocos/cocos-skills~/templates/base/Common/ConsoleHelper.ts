import { _decorator, EventTarget, Component, director } from 'cc';
const { ccclass, property } = _decorator;

export const consoleEvent = new EventTarget();
export const onReceivedMessageEvent = "onReceivedMessageEvent";
export const IFRAME_PARENT = "RLGR_PARENT"
export const IFRAME_CHILD = "RLGR_CHILD"
export const FROM = "from"
export const EVENT = "event"
export const DATA = "data"

@ccclass('ConsoleHelper')
export class ConsoleHelper extends Component 
{
    static Instance: ConsoleHelper;
    
    createInstance(){
        if(ConsoleHelper.Instance!=null) {
            this.destroy()
            return
        };
        ConsoleHelper.Instance = this
        if(!director.isPersistRootNode(this.node))
        {
            director.addPersistRootNode(this.node);
        }
    }
    start() 
    {
        this.createInstance();
        if (window)
        {
            console.warn("window Detected");
            //@ts-ignore
            window.onReceivedMessage = ConsoleHelper.Instance.onReceivedMessage.bind(this)
        }
        this.init();
    }

    sendMessageToParent(event = null, data = null)
    {
        let message = createChildMessage(event, data);
        window.parent.postMessage(message,'*');
       // window.top.postMessage(message,'*');
    }

    onReceivedMessage(msg)
    {
        consoleEvent.emit(onReceivedMessageEvent, msg);
    }

    init()
    {
        if(window.addEventListener)
        {
            console.warn("addEventListener Detected");
            //@ts-ignore
            window.addEventListener("message", window.onReceivedMessage, false);
        }
        else
        {
            console.warn("attachEvent Detected");
            //@ts-ignore
            window.attachEvent("onmessage", window.onReceivedMessage);
        }
    }
}

export function createParentMessage(event = null, data = null){
    return {
        [FROM]:IFRAME_PARENT,
        [EVENT]:event,
        [DATA]:data
    }
}
  
export function createChildMessage(event = null, data = null){
    return {
        [FROM]:IFRAME_CHILD,
        [EVENT]:event,
        [DATA]:data
    }
}

export function isParentMessage(msg){
    return msg!=null && msg[FROM]==IFRAME_PARENT;
}

export function isChildMessage(msg){
    return msg!=null && msg[FROM]==IFRAME_CHILD;
}

export function getUrl(endPoint, roomId, userAppId, userName, userAvatar){
    let url = endPoint + "/hubs/game"
    + "?roomId=" + roomId
    + "&userAppId=" + userAppId
    + "&userName=" + userName
    + "&userAvatar=" + userAvatar;
    return url;
}