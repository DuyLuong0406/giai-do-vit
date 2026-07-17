import { _decorator, Component, Node, sp } from 'cc';
const { ccclass, property } = _decorator;

@ccclass('SpineSkelectonManager')
export class SpineSkelectonManager
{
    private skelectonCacheMap: Map<string, sp.spine.SkeletonData> = null;

    private static _instance: SpineSkelectonManager = null;
    public static getInstance(): SpineSkelectonManager
    {
        if (!SpineSkelectonManager._instance)
        {
            SpineSkelectonManager._instance = new SpineSkelectonManager();
            SpineSkelectonManager._instance.skelectonCacheMap = new Map<string, sp.spine.SkeletonData>();
        }
        return SpineSkelectonManager._instance;
    }

    generateSkelectonKey(...names: any[]): string
    {
        return names.join("_");
    }

    getCopySkelectonData(key: string, baseData: sp.SkeletonData)
    {
        if(key && this.skelectonCacheMap.has(key))
        {
            return this.skelectonCacheMap.get(key);
        }
        
        let spineData: sp.spine.SkeletonData = null;
        if(baseData.skeletonJsonStr)
        {
            spineData = sp.spine.wasmUtil.createSpineSkeletonDataWithJson(baseData.skeletonJsonStr, baseData.atlasText);
        }
        else
        {
            const rawData = new Uint8Array(baseData._nativeAsset);
            const byteSize = rawData.length;
            const ptr = sp.spine.wasmUtil.queryStoreMemory(byteSize);
            const wasmMem = sp.spine.wasmUtil.wasm.HEAPU8.subarray(ptr, ptr + byteSize);
            wasmMem.set(rawData);
            spineData = sp.spine.wasmUtil.createSpineSkeletonDataWithBinary(byteSize, baseData.atlasText);
        }

        if(key)
        {
            this.skelectonCacheMap.set(key, spineData);
        }
        return spineData;
    }

    mergeSkin(animComp: sp.Skeleton, baseData: sp.SkeletonData, ...skinList: string[])
    {
        const key = this.generateSkelectonKey(...skinList);
        // console.log("mergeSkin", key);
        const copyData = this.getCopySkelectonData(key, baseData);
        const petSkin = copyData.findSkin(skinList[0]);
        const runtimeData = animComp.skeletonData.getRuntimeData();
        skinList.forEach((skinName)=>
        {
            const skin = runtimeData.findSkin(skinName);
            petSkin.addSkin(skin);
        });

        animComp._skeleton.setSkin(petSkin);
        animComp.setSlotsToSetupPose();
        animComp.setToSetupPose();
        animComp.setBonesToSetupPose();
    }

    private logCache()
    {
        if(this.skelectonCacheMap)
        {
            this.skelectonCacheMap.forEach((value, key)=>
            {
                console.log(key, value.fps, value);
            });
        }
    }
}

