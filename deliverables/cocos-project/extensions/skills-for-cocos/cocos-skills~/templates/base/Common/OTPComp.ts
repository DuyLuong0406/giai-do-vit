import { _decorator, CCInteger, Component, EditBox, Node } from 'cc';
const { ccclass, property } = _decorator;

@ccclass('OTPComp')
export class OTPComp extends Component 
{
    @property(EditBox)
    editBox: EditBox = null;

    @property(CCInteger)
    otpLength: number = 4;

    protected onLoad(): void {
        if(!this.editBox)
        {
            this.editBox = this.getComponent(EditBox);
        }
    }

    protected start(): void 
    {
        this.editBox.maxLength = this.otpLength;
        this.editBox.string = "";
        this.editBox.placeholder = "";
        for(let i = 0; i < this.otpLength; i++)
        {
            this.editBox.placeholder += "-";
        }
    }

    onInputChanged()
    {
        let otp = this.editBox.string;
        if(otp.length > this.otpLength)
        {
            otp = otp.substring(0, this.otpLength);
            this.editBox.string = otp;
        }
        else if(otp.length < this.otpLength)
        {
            for(let i = otp.length; i < this.otpLength; i++)
            {
                otp += "-";
            }
            this.editBox.string = otp;
        }
    }
}

