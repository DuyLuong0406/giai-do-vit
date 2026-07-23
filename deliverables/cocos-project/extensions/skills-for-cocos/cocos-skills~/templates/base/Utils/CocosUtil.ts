import { _decorator, assetManager, Component, director, error, EventHandler, ImageAsset, instantiate, Label, native, Node, Prefab, Rect, screen, Size, sp, SpriteFrame, sys, Texture2D, UITransform, v3, Vec2, Vec3 } from 'cc';

/**
 *  Common functions for Cocos
 */
export default class CocosUtil 
{
    public static isPlatformIOS() 
    {
        return sys.platform == sys.Platform.IOS;
    }

    public static isPlatformAndroid() 
    {
        return sys.platform == sys.Platform.ANDROID;
    }

    public static isMobile() 
    {
        return sys.isMobile;
    }

    public static isBrowser() 
    {
        return sys.isBrowser;
    }

    public static isNative() 
    {
        return sys.isNative;
    }

    public static getScreenResolution(): Size
    {
        return screen.windowSize;
    }
    
    /**
     * Create EventHandler for Button
     * @param node 
     * @param componentName 
     * @param handlerEvent 
     * @param custom 
     * @returns EventHandler Component
     * @example
     * const clickEventHandler = CocosUtil.createClickBtnEvent(this.node, "ButtonComp", "tapOnButton", "custom data");
     * this.node.getComponent(Button).clickEvents.push(clickEventHandler);
     */
    public static createClickBtnEvent(node: Node, componentName: string, handlerEvent: string, custom: string = ""): EventHandler
    {
        const clickEventHandler = new Component.EventHandler();
        clickEventHandler.target = node; //This node is the node to which your event handler code component belongs
        clickEventHandler.component = componentName; //This is the code file name
        clickEventHandler.handler = handlerEvent;
        clickEventHandler.customEventData = custom;
        return clickEventHandler;
    }

    /**
     * Get the local position of fromNode in targetNode's spatial reference system
     * @param fromNode 
     * @param targetNode 
     * @param pos 
     * @returns Local position of fromNode in Vector3
     */
    public static getRelativePositionBetweenNodes(fromNode: Node, targetNode: Node, pos: Vec3 = null): Vec3
    {
        let parent = fromNode;
        if (fromNode.parent) parent = fromNode.parent;
        let worldSpace: Vec3 = null;
        if(pos) 
        {
            worldSpace = fromNode?.getComponent(UITransform)?.convertToWorldSpaceAR(pos);
        }
        else
        {
            worldSpace = parent?.getComponent(UITransform)?.convertToWorldSpaceAR(fromNode.position);
        }

        if(!worldSpace) return Vec3.ZERO;
        return targetNode?.getComponent(UITransform)?.convertToNodeSpaceAR(worldSpace);
    }      

    /**
     * Get the local position of fromNode in targetNode's 2D spatial reference system.
     * @param fromNode 
     * @param targetNode 
     * @param pos 
     * @returns Local position of fromNode in Vector2
     */
    public static getRelativePosition2DBetweenNodes(fromNode: Node, targetNode: Node, pos: Vec2 = null): Vec2
    {
        let parent = fromNode;
        if (fromNode.parent) parent = fromNode.parent;
        let worldSpace: Vec3 = null;
        if(pos) 
        {
            worldSpace = fromNode?.getComponent(UITransform)?.convertToWorldSpaceAR(v3(pos.x, pos.y, 0));
        }
        else
        {
            worldSpace = parent?.getComponent(UITransform)?.convertToWorldSpaceAR(fromNode.position);
        }

        if(!worldSpace) return Vec2.ZERO;
        const reuslt = targetNode.getComponent(UITransform).convertToNodeSpaceAR(worldSpace);
        return new Vec2(reuslt.x, reuslt.y);
    }

    /**
     * Check if a point is within rect transform, useful for UI elements
     * @param rect 
     * @param point 
     * @returns bool
     * @example
     * const box = this.node.getComponent(UITransform).getBoundingBox();
     * const result = CocosUtil.checkPointInRectTransform(box, touchPosition);
     */
    public static checkPointInRectTransform(rect: Rect, point: Vec2): boolean
    {
        const result = point.x >= rect.origin.x && 
                        point.x <= rect.origin.x + rect.size.width && 
                        point.y >= rect.origin.y && 
                        point.y <= rect.origin.y + rect.size.height;
        return result;
    }

    /**
     * Clone a new Node from an existing Node, return the specific Component of the new Node
     * @param item 
     * @param node 
     * @param parent 
     * @param insert 
     * @param clonePosition 
     * @returns Component
     */
    public static cloneItemFromNode<T extends Component>(
        item: new () => T, 
        node: Node, 
        parent: Node = null, 
        insert: boolean = false,
        clonePosition: boolean = false
    ): T 
    {
        if (!node) return null;
        if(!parent) parent = node.parent;
        const newNode = instantiate(node);
        if (insert) parent.insertChild(newNode, 0);
        else parent.addChild(newNode);

        if(clonePosition) newNode.setPosition(node.position);
        else newNode.setPosition(0, 0, 0);
        
        const newItem = newNode.getComponent(item);
        newItem.node.active = true;
        node.active = false;
        return newItem;
    }

    /**
     * Create a new Node from a Prefab, return the specific Component of the new Node
     * @param item 
     * @param prefab 
     * @param parent 
     * @param insert 
     * @returns Component
     */
    public static createItemFromPrefab<T extends Component>(
        item: new () => T, 
        prefab: Prefab, 
        parent: Node,
        insert: boolean = false
    ): T 
    {
        if (!prefab) return null;
        if(!parent) parent = director.getScene();
        const newNode = instantiate(prefab);
        if (insert) parent.insertChild(newNode, 0);
        else parent.addChild(newNode);

        newNode.setPosition(0, 0, 0);

        const newItem = newNode.getComponent(item);
        newItem.node.active = true;
        return newItem;
    }

    /**
     * Play a new animation once and then return to old animation when finished. If returnedAnimation is empty, it will stop animation
     * Works with Spine
     * @param skeleton 
     * @param animation 
     * @param returnedAnimation 
     * @param onCompleted 
     */
    public static spinePlayAnimOnceThenReturn(
        skeleton: sp.Skeleton, 
        animation: string, 
        returnedAnimation: string, 
        onCompleted: Function = null
    ) 
    {
        if (skeleton == null || skeleton == undefined) return;
        skeleton.setCompleteListener((trackEntry: sp.spine.TrackEntry) => 
        {
            if(returnedAnimation != "" && returnedAnimation != null) skeleton.setAnimation(0, returnedAnimation, true);
            if(trackEntry.animation && trackEntry.animation.name == animation) onCompleted && onCompleted();
        });
        skeleton.setAnimation(0, animation, false);
    }

    /**
     * Set the content of label with auto size
     * @param label 
     * @param content 
     */
    public static setContentLabelAutoSize(label: Label, content: string, triggerLength: number = 30) 
    {
        if(content.length > triggerLength) 
        {
            // label.node. = (30 * label.fontSize) / 2;
            label.overflow = Label.Overflow.RESIZE_HEIGHT;
        } 
        else 
        {
            label.overflow = Label.Overflow.NONE;
        }
        label.string = content;
    }

    /**
     * Prevents words from breaking in the middle when wrapping text in Cocos Creator 2.x Label.
     * @param label 
     * @param content
     * @returns A properly formatted string with words wrapped without breaking mid-word.
     */
    public static setContentLabelAutoWrapping(label: Label, content: string, maxWidth: number = 30) 
    {
        let words = content.split(" ");
        let formattedText = "";
        let line = "";

        /**
         * Measures the width of a given text using the label's font settings.
         *
         * @param str - The text to measure.
         * @returns The width of the text in pixels.
         */
        const measureTextWidth = (str: string): number => {
            let tempNode = new Node();
            tempNode.addComponent(UITransform);
            let tempLabel = tempNode.addComponent(Label);
            tempLabel.font = label.font;
            tempLabel.fontSize = label.fontSize;
            tempLabel.lineHeight = label.lineHeight;
            tempLabel.string = str;
            let textWidth = tempNode.getComponent(UITransform).contentSize.width;
            tempNode.destroy();
            return textWidth;
        };

        for (let word of words) {
            let tempLine = line.length > 0 ? line + " " + word : word;

            if (measureTextWidth(tempLine) > maxWidth) {
                formattedText += line + "\n";
                line = word; // Move the word to the next line
            } else {
                line = tempLine;
            }
        }

        formattedText += line; // Append the last line
        label.string = formattedText;
        return formattedText;
    }

    /**
     * Copy selected text to clipboard
     * @param str 
     * @param cb 
     * @param err 
     * @native Use built-in engine native api
     * @web Use navigator, which requires user's permission. If permission is denied, use legacy copy
     * @see `copyToClipboardLegacy`
     */
    public static copyToClipboard(str: string, cb: Function = null, err: Function = null) 
    {
        switch (sys.platform) 
        {
            case sys.Platform.ANDROID:
            case sys.Platform.IOS:
                try
                {
                    native.copyTextToClipboard(str);
                    cb && cb();
                }
                catch(error)
                {
                    err && err(error);
                }
                break;
            case sys.Platform.MOBILE_BROWSER:
            case sys.Platform.DESKTOP_BROWSER:
                try
                {
                    navigator.clipboard.writeText(str)
                    .then(()=>
                    {
                        console.log("Copy to Clipboard Success");
                        cb && cb();
                    })
                    .catch((error) => 
                    { 
                        console.error("Copy to Clipboard Fail", error);
                        // use old commandExec() way
                        const el = document.createElement("textarea");
                        el.value = str;
                        document.body.appendChild(el);
                        el.select();
                        document.execCommand("copy");
                        document.body.removeChild(el);
                        cb && cb();
                    });
                }
                catch(error)
                {
                    err && err(error);
                }
                break;
        }
    }

    /**
     * Legacy copy to clipboard api for web platform
     * @deprecated Use `CocosUtil.copyToClipboard()` instead
     * @param str 
     * @param cb 
     * @param err 
     */
    public static copyToClipboardLegacy(str: string, cb?: () => void, err?: (error) => void) 
    {
		try 
        {
			const el = document.createElement("textarea");
			el.value = str;
			document.body.appendChild(el);
			el.select();
			document.execCommand("copy", false);
			document.body.removeChild(el);

			cb && cb();
		}
		catch(error) 
        {
			err && err(error);
		}
	}

    /**
     * Paste selected text from clipboard
     * @param cb 
     * @param err 
     * @native Not supported yet
     * @web Use navigator, which requires user's permission. If permission is denied, use legacy paste
     * @see `pasteFromClipboardLegacy`
     */
    public static pasteFromClipboard(cb: (content: string)=>void = null, err: Function = null)
    {
        switch (sys.platform) 
        {
            case sys.Platform.ANDROID:
            case sys.Platform.IOS:
                // Native.getInstance().call("pasteFromClipBoard");
                break;
            case sys.Platform.MOBILE_BROWSER:
            case sys.Platform.DESKTOP_BROWSER:
                try
                {
                    navigator.clipboard.readText()
                    .then((text) => 
                    {
                        cb && cb(text);
                    })
                    .catch((error) => 
                    {
                        // use old commandExec() way
                        const el = document.createElement("textarea");
                        document.body.appendChild(el);
                        el.select();
                        document.execCommand("paste");
                        document.body.removeChild(el);
                        cb && cb(el.value);
                    });
                }
                catch(error)
                {
                    err && err(error);
                }
                break;
        }
    }

    /**
     * Legacy paste from clipboard api for web platform
     * @deprecated Use `CocosUtil.pasteFromClipboard()` instead
     * @param cb 
     * @param err 
     */
    public static pasteFromClipboardLegacy(cb?: (content: string) => void, err?: (error) => void) 
    {
		try 
        {
			const el = document.createElement("textarea");
            document.body.appendChild(el);
            el.select();
            document.execCommand("paste");
            document.body.removeChild(el);
            cb && cb(el.value);
		}
		catch(error) 
        {
			err && err(error);
		}
	}

    /**
     * Load image from url and convert to compatible SpriteFrame for cocos
     * @param url 
     * @param callback 
     * @Extension png, jpeg, jpg (default)
     * @Note Not support webp format
     */
    static loadImage(url: string, callback?: (sprite?: SpriteFrame, err?: Error) => void) 
    {
		if (url == "" || !url) 
        {
			console.error("Load Image error empty url");
			return;
		}

		try 
        {
            //get file extension from url
            const extension = url.split('.').pop();
            const ext = extension ? extension : "jpg";
			assetManager.loadRemote<ImageAsset>(url, { ext: `.${ext}` }, function (err, imageAsset) {
				if (err != null) 
                {
					callback && callback(undefined, err);
					return;
				}

				// console.warn(url, imageAsset);
				const sprite_Frame = new SpriteFrame();
				const texture = new Texture2D();
				texture.image = imageAsset;
				sprite_Frame.texture = texture;
				callback && callback(sprite_Frame);
			});
		}
		catch (error) 
        {
			callback && callback(undefined, Error("Error when loading img: " + error.message));
		}
	}

    /**
     * Load script to ROM for web platform
     * @param url 
     * @param module 
     * @param cb 
     */
    public static loadScriptOnWeb(url: string, module: boolean = false, cb: ()=>void = null) 
    {
        if(!sys.isBrowser) return;
        if(url == null || url == "") return;
        
        function scriptLoaded() 
        {
            document.body.removeChild(domScript);
            domScript.removeEventListener("load", scriptLoaded, false);
            cb && cb();
        }

        try
        {
            var domScript = document.createElement("script");
            domScript.async = true;
            domScript.src = url;
            if(module)
                domScript.type = "module";
            domScript.addEventListener("load", scriptLoaded, false);
            document.body.appendChild(domScript);
        }
        catch(e)
        {
            console.error("loadScript error", e);
        }
    }
}
  

