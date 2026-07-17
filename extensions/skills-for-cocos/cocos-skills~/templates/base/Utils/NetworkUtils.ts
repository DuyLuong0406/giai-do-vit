import { ConnectError, Code } from "@connectrpc/connect";

export default class NetworkUtils
{
    static checkImageURL(url: string) 
    {
		const imageRegex = /\.(jpg|jpeg|png)$/i;
		return imageRegex.test(url);
	}

    public static getGrpcCode(code: Code, message: string): number
    {
        let ss = message.split("grpc-status: ");
        let grpcCode = (ss.length > 1 ? parseInt(ss[1]) : code) as number;
        return grpcCode;
    }
    
    public static getUrlParameter(name: string, url: string): string 
    {
        name = name.replace("/[[]/", "\\[").replace("/[]]/", "\\]");
        let regex = new RegExp("[\\?&]" + name + "=([^&#]*)");
        let results = regex.exec(url);
        return results === null ? "" : decodeURIComponent(results[1].replace(/\+/g, " "));
    }

    public static removeParameterUrl(sParam: string, sourceURL: string): string 
    {
        let rtn = sourceURL.split("?")[0],
            param: string = "",
            params_arr: string[] = [],
            queryString = sourceURL.indexOf("?") !== -1 ? sourceURL.split("?")[1] : "";
        if(queryString !== "") 
        {
            params_arr = queryString.split("&");
            for(var i = params_arr.length - 1; i >= 0; i -= 1) 
            {
                param = params_arr[i].split("=")[0];
                if(param === sParam) 
                {
                    params_arr.splice(i, 1);
                }
            }
            if(params_arr.length) 
                rtn = rtn + "?" + params_arr.join("&");
        }
        return rtn;
    }

    public static removeAllParameterUrl(sourceURL: string): string 
    {
        let rtn = sourceURL.split("?")[0],
            param: string = "",
            params_arr: string[] = [],
            queryString = sourceURL.indexOf("?") !== -1 ? sourceURL.split("?")[1] : "";
        if (queryString !== "") 
        {
            params_arr = queryString.split("&");
            for (var i = params_arr.length - 1; i >= 0; i -= 1) 
            {
                param = params_arr[i].split("=")[0];
                params_arr.splice(i, 1);
            }
            if (params_arr.length) rtn = rtn + "?" + params_arr.join("&");
        }
        return rtn;
    }

    //Parse Uint8Array to object
    public static convertUint8ArrayToObject<T>(data: Uint8Array): T 
    {
        const jsonString = new TextDecoder().decode(data); // Convert Uint8Array to string
        return JSON.parse(jsonString) as T; // Parse JSON string into an object
    }

    public static parseBase64Uint8ArrayToObject<T>(data: Uint8Array): T 
    {
        // Convert Uint8Array to Base64 string
        const base64String = btoa(String.fromCharCode(...data));
    
        // Decode Base64 back to JSON string
        const jsonString = atob(base64String);
    
        // Parse JSON string into an object
        return JSON.parse(jsonString) as T;
    }

    public static JsonToUint8ArrayEncode<T>(json: T | string): Uint8Array
    {
        if(!json) return null;
        try
        {
            var str = JSON.stringify(json, null, 0);
            var ret = new Uint8Array(str.length);
            for (var i = 0; i < str.length; i++) 
            {
                ret[i] = str.charCodeAt(i);
            }
            return ret
        }
        catch(e)
        {
            console.error("JsonToArray error", e);
            return null;
        }
    }

    public static uint8ArrayToJsonDecode<T>(binArray: Uint8Array): T
    {
        if(!binArray || binArray.length == 0) return null;
        try
        {
            let str: string = "";
            for (var i = 0; i < binArray.length; i++) 
            {
                str += String.fromCharCode(parseInt(binArray[i].toString()));
            }
            const ret = JSON.parse(str) as T;
            return ret;
        }
        catch(e)
        {
            console.error("binArrayToJson error", e);
            return null;
        }
    }

    public static jsonToBinary(json: object | string): Uint8Array 
    {
        const jsonString = typeof json === "string" ? json : JSON.stringify(json);
        const encoder = new TextEncoder();
        return encoder.encode(jsonString);
    }

    public static binaryToJson(binary: Uint8Array): object 
    {
        const decoder = new TextDecoder("utf-8");
        const jsonString = decoder.decode(binary);
        return JSON.parse(jsonString);
    }
}