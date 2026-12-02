import UILayer from './UILayer';
import UserDefault from './UserDefault';
import * as Config from './Config';
import { createCoroutine } from './CoroutineHelper';
const { ccclass, property } = cc._decorator;
async function _process4(helper) {
    const data1 = await helper.wait();
    const delegate = data1.delegate;
    const bgs = [];
    for (let i = 0; i < 3; i++) {
        const bg0 = delegate.seekNodeByName('bg' + i);
        bg0.active = false;
        bgs.push(bg0);
    }
    const count = 2 - UserDefault.getInstance().getIntegerForKey('MSG_SPEED', 1) + 1;
    helper = data1.helper;
    const data = data1.data;
    if (data.end) {
        if (data.money > 0) {
            bgs[2].active = true;
            const labs = [];
            for (let i = 0; i < 2; i++) {
                const lab = delegate.seekNodeByName('label' + i, bgs[2]);
                lab.active = false;
                labs.push(lab);
            }
            delegate.scheduleOnce(function () {
                labs[0].active = true;
                helper.next();
            }, 0.5 * count);
            await helper.wait();
            delegate.scheduleOnce(function () {
                labs[1].active = true;
                helper.next();
            }, 0.5 * count);
            await helper.wait();
        }
    } else {
        if (data.money > 0) {
            bgs[0].active = true;
            const lab = delegate.seekCompByName(cc.Label, 'label0', bgs[0]);
            lab.string = String(data.money);
            delegate.scheduleOnce(function () {
                helper.next();
            }, count);
            await helper.wait();
        }
        if (data.hasOwnProperty('items')) {
            const items = data.items;
            if (items && items.length > 0) {
                bgs[0].active = false;
                bgs[1].active = true;
                const nodes = [];
                for (let i = 0; i < 3; i++) {
                    const node = delegate.seekNodeByName('item' + i, bgs[1]);
                    node.active = false;
                    nodes.push(node);
                }
                let i = 0;
                for (const item of items) {
                    const node = nodes[i];
                    node.active = true;
                    const lab = delegate.seekCompByName(cc.Label, 'label', node);
                    lab.string = item.name();
                    delegate.loadByUrl(
                        function (data) {
                            if (data.err) return;
                            delegate.seekCompByName(cc.Sprite, 'icon', node).spriteFrame = data.ret;
                        },
                        'Global/texture/Item/' + item.icon() + '-1',
                        cc.SpriteFrame,
                    );
                    i++;
                    delegate.scheduleOnce(function () {
                        helper.next();
                    }, 0.5 * count);
                    await helper.wait();
                }
            }
        }
    }
    delegate.scheduleOnce(function () {
        helper.next();
    }, count + 2);
    await helper.wait();
    delegate.removeFromParent();
    data.func();
}
@ccclass
class RewardLayer extends UILayer {
    constructor() {
        super(...arguments);
    }
    onCreate(data) {
        this.playBackgroundSound(Config.BG_SOUND_IDX.REWARD);
        var helper = createCoroutine();
        _process4(helper);
        helper.next({
            delegate: this,
            data: data,
            helper: helper,
        });
    }
}
export default RewardLayer;
