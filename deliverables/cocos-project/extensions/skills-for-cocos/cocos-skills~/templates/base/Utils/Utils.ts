import { _decorator, Graphics, SpriteFrame, assetManager, sys, Color, Texture2D, ImageAsset, native, log } from 'cc';
import { QRCode, QRErrorCorrectLevel } from "./plugins/qrcode";

export class Utils 
{
	public static QRCreate(width: number, height: number, ctx: Graphics, url: string) {
		console.log("QRCreate " + url);

		var qrcode = new QRCode(-1, QRErrorCorrectLevel.H);
		qrcode.addData(url);
		qrcode.make();

		//block width and height
		var tileW = width / qrcode.getModuleCount();
		var tileH = height / qrcode.getModuleCount();

		//draw in the Graphics
		for (var row = 0; row < qrcode.getModuleCount(); row++) {
			for (var col = 0; col < qrcode.getModuleCount(); col++) {
				if (qrcode.isDark(row, col)) {
					ctx.fillColor = Color.BLACK;
				} else {
					ctx.fillColor = Color.WHITE;
				}

				var w = (Math.ceil((col + 1) * tileW) - Math.floor(col * tileW));
				var h = (Math.ceil((row + 1) * tileW) - Math.floor(row * tileW));
				ctx.rect(Math.round(col * tileW), Math.round(row * tileH), w, h);
				ctx.fill();

			}
		}

		return qrcode;
	}
}
