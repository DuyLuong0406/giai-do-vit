import { _decorator, sys, Size, screen, Vec2 } from 'cc';

const charsetUppercase = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
const charsetLowercase = "abcdefghijklmnopqrstuvwxyz";
const charsetNumber = "0123456789";

export default class GameUltils
{   
    public static isNullOrUndefined(object: any): boolean 
    {
        return object == null || object == undefined;
    }

    public static formatString(str: string, ...val: any[]) 
    {
        for (let index = 0; index < val.length; index++) 
        {
            str = str.replace(`{${index}}`, val[index].toString());
        }
        return str;
    }

    public static roundDecimal(num: number, digit: number = 2): number {
        const round  = Math.pow(10, digit);
        return Math.round((num + Number.EPSILON) * round) / round;
    }
 
    public static getNumberWithComas(value: number, rounded: number = 0): string
    {
        if(!value)
        {
            return "0";
        }
        const integer = Math.floor(value);
        let decimal = value - integer;
        const round  = Math.pow(10, rounded);
        decimal = Math.round((decimal + Number.EPSILON) * round) / round;
        const newVal = rounded > 0? (integer + decimal) : (decimal >= 0.5? (integer + 1) : integer);
        const newValStr = newVal.toString().split(".");
        const integerPart = newValStr[0].replace(/\B(?=(\d{3})+(?!\d))/g, ",");
        const decimalPart = newValStr[1]? newValStr[1] : "";

        if(decimalPart.length > rounded)
        {
            return integerPart.concat(`.${decimalPart.substring(0, rounded)}`);
        }

        return decimalPart.length > 0? integerPart.concat(`.${decimalPart}`) : integerPart;
    }
    
    public static getNumberWithDot(value: number, rounded: number = 0): string
    {
        const integer = Math.floor(value);
        let decimal = value - integer;
        const round  = Math.pow(10, rounded);
        decimal = Math.round((decimal + Number.EPSILON) * round) / round;
        const newVal = rounded > 0? (integer + decimal) : (decimal >= 0.5? (integer + 1) : integer);
        const newValStr = newVal.toString().split(".");
        const integerPart = newValStr[0].replace(/\B(?=(\d{3})+(?!\d))/g, ".");
        const decimalPart = newValStr[1]? newValStr[1] : "";

        if(decimalPart.length > rounded)
        {
            return integerPart.concat(`,${decimalPart.substring(0, rounded)}`);
        }

        return decimalPart.length > 0? integerPart.concat(`,${decimalPart}`) : integerPart;
    }

    public static formatRoundingLargeInteger(value: number): string
    {
        let sign = "";
        if (value < 0) 
        {
            sign = "-";
            value = -value;
        }
        var format = "";
        if(value >= 1000000000.0) 
        {
            value /= 1000000000.0;
            format = "B";
        } 
        else if(value >= 1000000.0) 
        {
            value /= 1000000.0;
            format = "M";
        } 
        else if(value >= 1000.0) 
        {
            value /= 1000.0;
            format = "K";
        }
        value = (Math.floor(value * 100 + 0.00000001) / 100);
        return sign + value + format;
    }

    public static formatMoneyWithinRange(money: number, shortenStart: number = 1000000): string 
    {
        let rs = "";
        if (money >= shortenStart) rs = GameUltils.formatRoundingLargeInteger(money);
        else rs = GameUltils.getNumberWithComas(money);
        return rs;
    }

    public static randomInsideCircle(R: number = 1): Vec2
    {
        let r = R * Math.sqrt(Math.random());
        let theta = Math.random() * 2 * Math.PI;
        let x = r * Math.cos(theta);
        let y = r * Math.sin(theta);
        return new Vec2(x, y);
    }

    public static getRandomInt(max: number, min: number = 0): number 
    {
        min = Math.ceil(min);
        max = Math.floor(max);
        return Math.floor(Math.random() * (max-min+1)) + min;
    }

    public static getRandomFloat(max: number, min: number = 0): number
    {
        return Math.random() * (max-min+1) + min;
    }

    public static getRandomEleInArray<T>(array: T[]): T
    {
        return array[this.getRandomInt(array.length-1)];
    }

    public static getRandomEleInArrayByIndex<T>(array: T[]): number
    {
        return this.getRandomInt(array.length-1);
    }

    public static sumAllNumberInArray(array: number[]) 
    {
        if(array.length <= 0) 
            return 0;
        return array.reduce((total, val) => total + val);
    }

    public static shuffle<T>(array: T[]): T[] 
    {
        for (let i = array.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          [array[i], array[j]] = [array[j], array[i]];
        }
        return array;
    }

    public static getFirstElementGreater(array: number[], target: number): number
    {
        // Array must be sorted
        let low = 0, high = array.length;  
        while (low != high) 
        {
            let mid = Math.floor((low + high) / 2); 
            if(array[mid] <= target) 
            {
                low = mid + 1;
            }
            else 
            {
                high = mid;
            }
        }
        return array[low];
    }

    public static getFirstElementLess(array: number[], target: number): number
    {
        // Array must be sorted
        let low = 0, high = array.length;  
        while (low != high) 
        {
            let mid = Math.floor((low + high) / 2); 
            if(array[mid] >= target) 
            {
                high = mid;
            }
            else 
            {
                low = mid + 1;
            }
        }
        return array[low];
    }

    /**
     * Formats a Date object based on a given format string.
     *
     * - yyyy → Full year (2025), yy → Short year (25)
     * - mm → Two-digit month (02), m → Single-digit month (2)
     * - dd → Two-digit day (09), d → Single-digit day (9)
     * - HH → Two-digit 24-hour (09), H → Single-digit 24-hour (9)
     * - hh → Two-digit 12-hour (09), h → Single-digit 12-hour (9)
     * - MM → Two-digit minute (05), M → Single-digit minute (5)
     * - ss → Two-digit second (08), s → Single-digit second (8)
     * - A → AM/PM, a → am/pm
     *
     * @param date The Date object.
     * @param format The format string (e.g., "yyyy-mm-dd HH:MM:ss A").
     * @returns Formatted date string.
     */
    public static formatDate(date: Date, format: string): string 
    {
        const hours12 = date.getHours() % 12 || 12; // Convert 24-hour to 12-hour format
        const replacements: { [key: string]: string } = {
            "yyyy": date.getFullYear().toString(),
            "yy": date.getFullYear().toString().slice(-2),
            "mm": String(date.getMonth() + 1).padStart(2, "0"),
            "m": (date.getMonth() + 1).toString(),
            "dd": String(date.getDate()).padStart(2, "0"),
            "d": date.getDate().toString(),
            "HH": String(date.getHours()).padStart(2, "0"),
            "H": date.getHours().toString(),
            "hh": String(hours12).padStart(2, "0"),
            "h": hours12.toString(),
            "MM": String(date.getMinutes()).padStart(2, "0"),
            "M": date.getMinutes().toString(),
            "ss": String(date.getSeconds()).padStart(2, "0"),
            "s": date.getSeconds().toString(),
            "A": date.getHours() >= 12 ? "PM" : "AM",
            "a": date.getHours() >= 12 ? "pm" : "am"
        };

        return format.replace(/yyyy|yy|mm|m|dd|d|HH|H|hh|h|MM|M|ss|s|A|a/g, match => replacements[match]);
    }

    public static getNumDaysOfMonth(date: Date)
    {
        switch(date.getMonth() + 1)
        {
            case 1:
            case 3:
            case 5:
            case 7:
            case 8:
            case 10:
            case 12:
                return 31;
            
            case 4:
            case 6:
            case 9:
            case 11:
                return 30;
            
            case 2:
                if(date.getFullYear() % 4 == 0)
                {
                    return 29;
                }
                else
                {
                    return 28;
                }
            
            default:
                return 30;
        }
    }

    public static getMonthString(month: number)
    {
        switch(month+1)
        {
            case 1:
                return "January";
            case 2:
                return "February";
            case 3:
                return "March";
            case 4:
                return "April";
            case 5:
                return "May";
            case 6:
                return "June";
            case 7:
                return "July";
            case 8:
                return "August";
            case 9:
                return "September";
            case 10:
                return "October";
            case 11:
                return "November";
            case 12:
                return "December";
        }
    }

    public static getMonthStringShort(month: number)
    {
        switch(month+1)
        {
            case 1:
                return "Jan";
            case 2:
                return "Feb";
            case 3:
                return "Mar";
            case 4:
                return "Apr";
            case 5:
                return "May";
            case 6:
                return "Jun";
            case 7:
                return "Jul";
            case 8:
                return "Aug";
            case 9:
                return "Sep";
            case 10:
                return "Oct";
            case 11:
                return "Nov";
            case 12:
                return "Dec";
        }
    }

    public static formatTimeInDay(date: Date, use12Hours: boolean = false): string
    {   
        return date.toLocaleTimeString('en-US', {
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit',
            hour12: use12Hours
        });
    }

    public static getDurationInfomationDetail(duration: number): {
        years: number,
        months: number,
        days: number,
        hours: number,
        minutes: number,
        seconds: number
    } {
        const sec = Math.floor(duration % 60);
        const min = Math.floor((duration / 60) % 60);
        const hr = Math.floor((duration / 3600) % 24);
        const days = Math.floor((duration / 86400) % 30);
        const months = Math.floor((duration / 2592000) % 12);
        const years = Math.floor(duration / 31536000);

        return {
            years: years,
            months: months,
            days: days,
            hours: hr,
            minutes: min,
            seconds: sec
        }
    }

    public static formatDurationCompact(duration: number): string {
        const sec = Math.floor(duration % 60);
        const min = Math.floor((duration / 60) % 60);
        const hr = Math.floor((duration / 3600) % 24);
        const days = Math.floor((duration / 86400) % 30);
        const months = Math.floor((duration / 2592000) % 12);
        const years = Math.floor(duration / 31536000);

        if (years > 0) return `${years}y ${months}m`;
        if (months > 0) return `${months}m ${days}d`;
        if (days > 0) return `${days}d ${hr}h`;
        if (hr > 0) return `${hr}h ${min}m`;
        if (min > 0) return `${min}m ${sec}s`;
        return `00m ${sec}s`;
    }

    // Digital Clock format: 02:15:30, 1:02:30:15
    public static formatDurationDigital(duration: number): string {
        if(duration <= 0) return "00:00:00";

        const sec = Math.floor(duration % 60);
        const min = Math.floor((duration / 60) % 60);
        const hr = Math.floor((duration / 3600) % 24);
        const days = Math.floor(duration / 86400);

        if (days > 0) return `${days}:${hr.toString().padStart(2, "0")}:${min.toString().padStart(2, "0")}:${sec.toString().padStart(2, "0")}`;
        return `${hr.toString().padStart(2, "0")}:${min.toString().padStart(2, "0")}:${sec.toString().padStart(2, "0")}`;
    }

    // Full Text format: 2 hours 15 minutes, 1 day 4 hours
    public static formatDurationFullText(duration: number): string {
        const sec = Math.floor(duration % 60);
        const min = Math.floor((duration / 60) % 60);
        const hr = Math.floor((duration / 3600) % 24);
        const days = Math.floor((duration / 86400) % 30);
        const months = Math.floor((duration / 2592000) % 12);
        const years = Math.floor(duration / 31536000);

        if (years > 0) return `${years} year${years > 1 ? "s" : ""} ${months} month${months > 1 ? "s" : ""}`;
        if (months > 0) return `${months} month${months > 1 ? "s" : ""} ${days} day${days > 1 ? "s" : ""}`;
        if (days > 0) return `${days} day${days > 1 ? "s" : ""} ${hr} hour${hr > 1 ? "s" : ""}`;
        if (hr > 0) return `${hr} hour${hr > 1 ? "s" : ""} ${min} minute${min > 1 ? "s" : ""}`;
        if (min > 0) return `${min} minute${min > 1 ? "s" : ""} ${sec} second${sec > 1 ? "s" : ""}`;
        return `${sec} second${sec > 1 ? "s" : ""}`;
    }

    public static generateUUID(): string 
    {
        // Generate a random UUID using the RFC4122 version 4 format
        return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => 
        {
            const r = Math.random() * 16 | 0;
            const v = c === 'x' ? r : (r & 0x3 | 0x8);
            return v.toString(16);
        });
    }

    public static generateGameToken(length: number): string 
    {
        const charset = charsetUppercase + charsetLowercase + charsetNumber;
        let token = "";
        for (let i = 0; i < length; i++) 
        {
            const randomIndex = Math.floor(Math.random() * charset.length);
            token += charset.charAt(randomIndex);
        }
        
        return token;
    }

    public static generateGameCode(length: number, allowNumber: boolean = true): string 
    {
        const charset = charsetUppercase + (allowNumber? charsetNumber : "");
        let token = "";
        
        for (let i = 0; i < length; i++) 
        {
            const randomIndex = Math.floor(Math.random() * charset.length);
            token += charset.charAt(randomIndex);
        }
        
        return token;
    }

    public static generateNumberCode(length: number): string 
    {
        const charset = charsetNumber;
        let token = "";
        
        for (let i = 0; i < length; i++) 
        {
            const randomIndex = Math.floor(Math.random() * charset.length);
            token += charset.charAt(randomIndex);
        }
        
        return token;
    }
}
