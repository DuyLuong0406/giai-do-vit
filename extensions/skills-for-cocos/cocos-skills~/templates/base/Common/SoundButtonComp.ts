import { _decorator, Component, Button, Toggle } from 'cc';
import SoundManager from '../Components/Sound/SoundManager';
import { getSoundName, SoundName } from '../Components/Sound/SoundName';
const {ccclass, property} = _decorator;

@ccclass('SoundButtonComp')
export default class SoundButtonComp extends Component {
    private button: Button | null = null;
    private toggle: Toggle | null = null;
    onLoad() {
        this.button = this.node.getComponent(Button);
        if (this.button != undefined) {
        var eventHandler = new Component.EventHandler();
        eventHandler.target = this.node;
        eventHandler.component = "SoundButtonComp";
        eventHandler.handler = "tapOnButton";
        eventHandler.customEventData = "";
        this.button.clickEvents.push(eventHandler);
        return;
        }

        this.toggle = this.node.getComponent(Toggle);
        if (this.toggle != undefined) {
        var checkEvent = new Component.EventHandler();
        checkEvent.target = this.node;
        checkEvent.component = "SoundButtonComp";
        checkEvent.handler = "tapOnButton";
        checkEvent.customEventData = "";

        this.toggle.checkEvents.push(checkEvent);
        }
      }
    
      tapOnButton() {
        SoundManager.getInstance()?.play(getSoundName(SoundName.SFX_TOUCH));
      }
}
