import * as Manager from './Manager';
import UserDefault from './UserDefault';
import JSEvent from './JSEvent';
import Sound from './Sound';
import * as EngineCfg from './EngineCfg';
import * as Config from './Config';
import Tool from './Tool';
var __values =
    (this && this.__values) ||
    function (o) {
        var s = 'function' === typeof Symbol && Symbol.iterator,
            m = s && o[s],
            i = 0;
        if (m) return m.call(o);
        if (o && 'number' === typeof o.length)
            return {
                next: function () {
                    o && i >= o.length && (o = void 0);
                    return {
                        value: o && o[i++],
                        done: !o,
                    };
                },
            };
        throw new TypeError(s ? 'Object is not iterable.' : 'Symbol.iterator is not defined.');
    };
class UIFrame extends cc.Component {
    constructor() {
        super(...arguments);
        this.m_manager = null;
        this.m_ud = null;
    }
    onCreate(data) {}
    releaseSelf() {}
    getMeta(key, def) {
        void 0 === def && (def = void 0);
        return this.m_manager.getMeta(key, def);
    }
    getMetaInt(key, def) {
        void 0 === def && (def = 0);
        return this.m_manager.getMetaInt(key, def);
    }
    _onInit(data) {
        this.m_manager = Manager.default.getInstance();
        this.m_ud = UserDefault.getInstance();
        try {
            this.onCreate(data);
            do {
                var anime = this['m_animeType'];
                if (!anime) break;
                if (this.node.childrenCount < 2) break;
                var node = this.node.children[1];
                node.removeComponent(cc.Widget);
                switch (anime) {
                    case EngineCfg.LAYER_ANIME.SCALE_DEATH:
                    case EngineCfg.LAYER_ANIME.SCALE:
                        var pos = this['m_bornPoint'];
                        node.scale = 0.1;
                        node.opacity = 88;
                        if (pos) {
                            node.position = pos;
                            var size = this.node.getContentSize();
                            cc.tween(node)
                                .to(0.1, {
                                    x: size.width / 2,
                                    y: size.height / 2,
                                    scale: 1.1,
                                    opacity: 255,
                                })
                                .to(0.05, {
                                    scale: 1,
                                })
                                .start();
                        } else
                            cc.tween(node)
                                .to(
                                    0.1,
                                    {
                                        scale: 1.1,
                                        opacity: 255,
                                    },
                                    {
                                        easing: 'elasticInOut',
                                    },
                                )
                                .to(0.05, {
                                    scale: 1,
                                })
                                .start();
                        break;
                    case EngineCfg.LAYER_ANIME.FALLING:
                        node.y += this.node.height;
                        cc.tween(node)
                            .to(
                                0.3,
                                {
                                    y: 0,
                                },
                                {
                                    easing: 'elasticInOut',
                                },
                            )
                            .start();
                }
            } while (false);
        } catch (err) {
            Manager.getManager().dispatchEvent('UPLOAD_TXT', {
                stack: err.stack,
            });
        }
    }
    _onRelease() {
        try {
            JSEvent.getInstance().removeEventListenerByTarget(this);
            this.m_manager.removeCmdByTarget(this);
            this.releaseSelf();
        } catch (err) {
            Manager.getManager().dispatchEvent('UPLOAD_TXT', {
                stack: err.stack,
            });
        }
    }
    convertToWorldSpaceAR(item) {
        var pos = item.convertToWorldSpaceAR(cc.v2(0, 0));
        return this.node.convertToNodeSpaceAR(pos);
    }
    convertToWorldSpace(item) {
        var pos = item.convertToWorldSpace(cc.v2(0, 0));
        return this.node.convertToNodeSpace(pos);
    }
    seekCompByName(type, name, parent) {
        void 0 === parent && (parent = null);
        return this.seekNodeByName(name, parent).getComponent(type);
    }
    seekNodeByName(name, parent) {
        void 0 === parent && (parent = null);
        return Manager.getManager().seekNodeByName(name, parent || this.node);
    }
    searchNodeByName(name, root) {
        void 0 === root && (root = null);
        null == root && (root = this.node);
        if (root.name == name) return root;
        var arrayRootChildren = root.children;
        for (var i in arrayRootChildren) {
            var v = arrayRootChildren[i];
            var child = v;
            if (null != child) {
                var res = this.searchNodeByName(name, child);
                if (null != res) return res;
            }
        }
    }
    addEventListener(eventName, func) {
        return Manager.getManager().addEventListener(eventName, this, func);
    }
    addEventListenerOnce(eventName, func) {
        var key = Manager.getManager().addEventListener(eventName, this, func, true);
        return key;
    }
    removeEventListener(key) {
        Manager.getManager().removeEventListener(key);
    }
    dispatchEvent(eventName, params, atOnce) {
        void 0 === params && (params = true);
        void 0 === atOnce && (atOnce = false);
        Manager.getManager().dispatchEvent(eventName, params, atOnce);
    }
    dispatchEventOnce(eventName, params, atOnce) {
        void 0 === params && (params = true);
        void 0 === atOnce && (atOnce = false);
        Manager.getManager().dispatchEvent(eventName, params, atOnce, true);
    }
    getLoadResByName(path) {
        return Manager.getManager().getLoadResByName(path);
    }
    addCmd(cmd, data, insert) {
        void 0 === data && (data = null);
        void 0 === insert && (insert = false);
        Manager.getManager().addCmd(this, cmd, data, insert);
    }
    replaceScene(sceneName, data) {
        void 0 === data && (data = null);
        Manager.getManager().replaceScene(sceneName, data);
    }
    nextFrameExec(func, params) {
        void 0 === params && (params = null);
        this.addCmd(EngineCfg.CMDS.CALL_FUNC, [func, params]);
    }
    getResource(name) {
        return null;
    }
    addLayer(info, data, is_model) {
        void 0 === data && (data = null);
        void 0 === is_model && (is_model = false);
    }
    fastInitList(data, init_n, func) {
        var e_1, _a;
        var i = 0;
        try {
            for (var data_1 = __values(data), data_1_1 = data_1.next(); !data_1_1.done; data_1_1 = data_1.next()) {
                var iter = data_1_1.value;
                i < init_n ? func(iter) : this.nextFrameExec(func, iter);
                i++;
            }
        } catch (e_1_1) {
            e_1 = {
                error: e_1_1,
            };
        } finally {
            try {
                data_1_1 && !data_1_1.done && (_a = data_1.return) && _a.call(data_1);
            } finally {
                if (e_1) throw e_1.error;
            }
        }
    }
    createTime(func, delay, once) {
        void 0 === once && (once = null);
        once ? this.scheduleOnce(func, delay) : this.schedule(func, delay, cc.macro.REPEAT_FOREVER, 0);
        return func;
    }
    removeTime(fn) {
        this.unschedule(fn);
    }
    loadByUrl(func, url, type) {
        void 0 === type && (type = null);
        if (!url || 0 == url.length) {
            func({
                err: new Error('url is undefine'),
            });
            return;
        }
        var eventName = JSEvent.getInstance().getNextIdx();
        this.addEventListener(eventName, func);
        type
            ? cc.resources.load(url, type, function (err, ret) {
                  Manager.getManager().dispatchEvent(
                      eventName,
                      {
                          err: err,
                          ret: ret,
                      },
                      true,
                      true,
                  );
              })
            : cc.loader.load(url, function (err, ret) {
                  Manager.getManager().dispatchEvent(
                      eventName,
                      {
                          err: err,
                          ret: ret,
                      },
                      true,
                      true,
                  );
              });
    }
    createAction(path) {
        var action = null;
        do {
            var scene = this.m_manager.getCurScene();
            var data = scene.getActionByPath(path);
            if (!data) break;
            var node = new cc.Node();
            node.addComponent(sp.Skeleton);
            action = node.getComponent(sp.Skeleton);
            action.skeletonData = data;
            action.premultipliedAlpha = false;
        } while (false);
        return action;
    }
    loadTexture(node, path, type) {
        void 0 === type && (type = 0);
        var sp = node.getComponent(cc.Sprite);
        path.lastIndexOf('.') >= 0 && (path = path.substring(0, path.lastIndexOf('.')));
        if (!sp) return;
        var scene = this.m_manager.getCurScene();
        var t = scene.getTextureByPath(path);
        if (!t) return;
        sp.spriteFrame = t;
    }
    setTouchEnabled(node, enabled) {
        enabled ? delete node['touchEnabled'] : (node['touchEnabled'] = false);
    }
    getSize() {
        return this.node.getContentSize();
    }
    playBackgroundSound(idx) {
        do {
            if (1 != this.m_ud.getIntegerForKey('musicon', 1)) break;
            if (idx < 0) {
                Sound.getInstance().stopBgSound();
                break;
            }
            idx += 2;
            var idx2 = idx;
            var url = 'Global/SoundTrk/' + idx2 + '-AudioTrack ' + idx2;
            this.loadByUrl(
                function (data) {
                    if (data.err) return;
                    Sound.getInstance().PlayBgSound(data.ret);
                },
                url,
                cc.AudioClip,
            );
        } while (false);
    }
    playSoundEffect(idx, n) {
        void 0 === n && (n = 1);
        var _loop_1 = () => {
            if (-1 == idx) return 'break';
            var SOUND_EFFECT_ENABLED = 1 == this_1.m_ud.getIntegerForKey('SOUND_EFFECT_ENABLED', 1);
            if (!SOUND_EFFECT_ENABLED) return 'break';
            var key = String(idx);
            if (0 == n) {
                var soundEffects = this_1._soundEffects;
                if (!soundEffects) return 'break';
                if (!soundEffects.hasOwnProperty(key)) return 'break';
                Sound.getInstance().stopEffect(soundEffects[key]);
                delete soundEffects[key];
                return 'break';
            }
            var url = void 0;
            url =
                idx >= 200
                    ? 'Global/Sound/Se_e_' + (idx - 200)
                    : idx >= 100
                      ? 'Global/Sound/Se_m_' + (idx - 100)
                      : 'Global/Sound/Se' + idx;
            this_1.loadByUrl(
                (data) => {
                    if (data.err) return;
                    void 0 == this._soundEffects && (this._soundEffects = {});
                    var soundEffects = this._soundEffects;
                    soundEffects[key] = Sound.getInstance().playEffect(data.ret, n < 0);
                },
                url,
                cc.AudioClip,
            );
        };
        var this_1 = this;
        do {
            var state_1 = _loop_1();
            if ('break' === state_1) break;
        } while (false);
    }
    removeTouchEventListener(btn2) {
        var node;
        node = btn2 instanceof cc.Component ? btn2.node : btn2;
        node.off(cc.Node.EventType.TOUCH_START);
        node.off(cc.Node.EventType.TOUCH_MOVE);
        node.off(cc.Node.EventType.TOUCH_END);
        node.off(cc.Node.EventType.TOUCH_CANCEL);
    }
    addTouchEventListener(btn2, func) {
        var node;
        node = btn2 instanceof cc.Component ? btn2.node : btn2;
        node.on(
            cc.Node.EventType.TOUCH_START,
            (ev) => {
                if (this.isInteractable(node))
                    try {
                        func(btn2, EngineCfg.TouchEventType.began, ev);
                    } catch (err) {
                        Manager.getManager().dispatchEvent('UPLOAD_TXT', {
                            stack: err.stack,
                        });
                    }
            },
            this,
            true,
        );
        node.on(cc.Node.EventType.TOUCH_MOVE, (ev) => {
            if (this.isInteractable(node))
                try {
                    func(btn2, EngineCfg.TouchEventType.moved, ev);
                } catch (err) {
                    Manager.getManager().dispatchEvent('UPLOAD_TXT', {
                        stack: err.stack,
                    });
                }
        });
        node.on(cc.Node.EventType.TOUCH_END, (ev) => {
            if (this.isInteractable(node))
                try {
                    node.getComponent(cc.Button) && Sound.getInstance().playEffect(Manager.getManager().clickEff);
                    func(btn2, EngineCfg.TouchEventType.ended, ev);
                } catch (err) {
                    Manager.getManager().dispatchEvent('UPLOAD_TXT', {
                        stack: err.stack,
                    });
                }
        });
        node.on(cc.Node.EventType.TOUCH_CANCEL, (ev) => {
            if (this.isInteractable(node))
                try {
                    func(btn2, EngineCfg.TouchEventType.canceled, ev);
                } catch (err) {
                    Manager.getManager().dispatchEvent('UPLOAD_TXT', {
                        stack: err.stack,
                    });
                }
        });
    }
    isInteractable(node) {
        var btn = node.getComponent(cc.Button);
        if (btn) return btn.interactable;
        var touchEnabled = node['touchEnabled'];
        if (void 0 != touchEnabled && false == touchEnabled) return false;
        return true;
    }
    setNodeVisible(nodes, idx) {
        for (var index = 0; index < nodes.length; index++) nodes[index].active = idx == index;
    }
    setButtonDisabled(nodes, idx) {
        for (var index = 0; index < nodes.length; index++) nodes[index].interactable = idx != index;
    }
    cmdToast(info, delay) {
        void 0 === delay && (delay = false);
        delay
            ? Manager.getManager().addCmd(Manager.getManager(), Config.EX_CMDS.TOAST, [info])
            : Manager.getManager().cmdToast(info);
    }
    static CreateAnime2(node, res, h, during, offset) {
        var sprite = node.addComponent(cc.Sprite);
        sprite.type = cc.Sprite.Type.SIMPLE;
        sprite.sizeMode = cc.Sprite.SizeMode.TRIMMED;
        sprite.trim = false;
        var anime = node.addComponent(cc.Animation);
        var w = res.width;
        var col = Math.floor(res.height / h);
        var spriteFrame = [];
        var props;
        var now = 0;
        var total = 24;
        var frame_time = 1 / total;
        var events;
        var total_n = 0;
        for (var i = 0; i < col; i++) {
            var sp1 = new cc.SpriteFrame(res, cc.rect(0, i * (h + offset), w, h), false, cc.v2(0, 0), cc.size(w, h));
            spriteFrame.push({
                frame: now,
                value: sp1,
            });
            var n = during;
            now += frame_time * n;
            total_n += n;
        }
        var clip = new cc.AnimationClip();
        clip.sample = total || clip.sample;
        clip['_duration'] = total_n / clip.sample;
        clip.curveData = {
            comps: {
                'cc.Sprite': {
                    spriteFrame: spriteFrame,
                },
            },
        };
        clip.name = 'anime';
        clip.speed = 1;
        clip.wrapMode = cc.WrapMode.Loop;
        props && (clip.curveData.props = props);
        events && (clip.events = events);
        anime.addClip(clip);
        anime.play('anime');
        return anime;
    }
    static CreateAnime(node, anime3, res, sizes, yoffset, flag) {
        var e_2, _a, e_3, _b, e_4, _c;
        void 0 === flag && (flag = 0);
        var sprite = node.addComponent(cc.Sprite);
        sprite.type = cc.Sprite.Type.SIMPLE;
        sprite.sizeMode = cc.Sprite.SizeMode.TRIMMED;
        sprite.trim = false;
        var json = anime3.json;
        var anime = node.addComponent(cc.Animation);
        for (var actionName in json) {
            var _frames = json[actionName];
            var count = 1;
            2 & flag && (count = -1 != actionName.indexOf('_3') ? 2 : 1);
            4 & flag && (count = 2);
            for (var index = 0; index < count; index++) {
                var spriteData = {};
                _frames = Tool.clone(_frames);
                if (1 & flag) {
                    var frame = _frames[0];
                    var props_1 = void 0;
                    frame.hasOwnProperty('props') || (frame.props = {});
                    props_1 = frame.props;
                    props_1.hasOwnProperty('position') || (props_1.position = [[0, 0, 0]]);
                    props_1.hasOwnProperty('scaleX') || (props_1.scaleX = [node.scaleX]);
                    props_1.hasOwnProperty('color') || (props_1.color = [16777215]);
                    props_1.hasOwnProperty('opacity') || (props_1.opacity = [255]);
                }
                if (1 == index)
                    try {
                        for (
                            var _frames_1 = ((e_2 = void 0), __values(_frames)), _frames_1_1 = _frames_1.next();
                            !_frames_1_1.done;
                            _frames_1_1 = _frames_1.next()
                        ) {
                            var frame = _frames_1_1.value;
                            if (!frame.hasOwnProperty('props')) continue;
                            var val = frame.props;
                            val.hasOwnProperty('position') && (val.position[0][0] *= -1);
                            val.hasOwnProperty('scaleX') && (val.scaleX[0] *= -1);
                        }
                    } catch (e_2_1) {
                        e_2 = {
                            error: e_2_1,
                        };
                    } finally {
                        try {
                            _frames_1_1 && !_frames_1_1.done && (_a = _frames_1.return) && _a.call(_frames_1);
                        } finally {
                            if (e_2) throw e_2.error;
                        }
                    }
                var props = void 0;
                var now = 0;
                var total = 24;
                var frame_time = 1 / total;
                var events = void 0;
                var total_n = 0;
                try {
                    for (
                        var _frames_2 = ((e_3 = void 0), __values(_frames)), _frames_2_1 = _frames_2.next();
                        !_frames_2_1.done;
                        _frames_2_1 = _frames_2.next()
                    ) {
                        var iter = _frames_2_1.value;
                        if (iter.hasOwnProperty('sprite')) {
                            var sprite_1 = iter.sprite;
                            if (sprite_1.hasOwnProperty('idx')) {
                                var t = sprite_1.t;
                                var idx = sprite_1.idx;
                                var size = sizes[t];
                                var w = (size >> 8) & 255;
                                var h = 255 & size;
                                var sp1 = new cc.SpriteFrame(
                                    res[t],
                                    cc.rect(0, idx * (h + 2 * yoffset) + yoffset, w, h),
                                    false,
                                    cc.v2(0, 0),
                                    cc.size(w, h),
                                );
                                sp1.name = String((idx << 24) | (t << 16) | size);
                                spriteData.hasOwnProperty('spriteFrame') || (spriteData.spriteFrame = []);
                                spriteData.spriteFrame.push({
                                    frame: now,
                                    value: sp1,
                                });
                            }
                            if (sprite_1.hasOwnProperty('fillType')) {
                                spriteData.hasOwnProperty('fillType') || (spriteData.fillType = []);
                                spriteData.fillType.push({
                                    frame: now,
                                    value: sprite_1.fillType,
                                });
                            }
                            if (sprite_1.hasOwnProperty('fillStart')) {
                                spriteData.hasOwnProperty('fillStart') || (spriteData.fillStart = []);
                                spriteData.fillStart.push({
                                    frame: now,
                                    value: sprite_1.fillStart,
                                });
                            }
                            if (sprite_1.hasOwnProperty('fillRange')) {
                                spriteData.hasOwnProperty('fillRange') || (spriteData.fillRange = []);
                                spriteData.fillRange.push({
                                    frame: now,
                                    value: sprite_1.fillRange,
                                });
                            }
                        }
                        var n = iter.hasOwnProperty('frame') ? iter.frame : 1;
                        var props1 = void 0;
                        iter.hasOwnProperty('props') && (props1 = iter.props);
                        var events1 = void 0;
                        iter.hasOwnProperty('events') && (events1 = iter.events);
                        if (events1) {
                            events || (events = []);
                            for (var key in events1) {
                                var ary = events1[key];
                                try {
                                    for (
                                        var ary_1 = ((e_4 = void 0), __values(ary)), ary_1_1 = ary_1.next();
                                        !ary_1_1.done;
                                        ary_1_1 = ary_1.next()
                                    ) {
                                        var iter_1 = ary_1_1.value;
                                        events.push({
                                            frame: now,
                                            func: '__cb' + key,
                                            params: [iter_1],
                                        });
                                    }
                                } catch (e_4_1) {
                                    e_4 = {
                                        error: e_4_1,
                                    };
                                } finally {
                                    try {
                                        ary_1_1 && !ary_1_1.done && (_c = ary_1.return) && _c.call(ary_1);
                                    } finally {
                                        if (e_4) throw e_4.error;
                                    }
                                }
                            }
                        }
                        if (props1) {
                            props || (props = {});
                            for (var key in props1) {
                                var ary = props1[key];
                                props.hasOwnProperty(key) || (props[key] = []);
                                var data8 = {
                                    frame: now,
                                };
                                if ('color' == key) {
                                    var color = ary[0];
                                    var r = (color >> 16) & 255;
                                    var g = (color >> 8) & 255;
                                    var b = 255 & color;
                                    data8['value'] = cc.color(r, g, b);
                                } else data8['value'] = ary[0];
                                (ary.length > 1 && 1 == ary[1]) || (data8['curve'] = 'constant');
                                props[key].push(data8);
                            }
                        }
                        now += frame_time * n;
                        total_n += n;
                    }
                } catch (e_3_1) {
                    e_3 = {
                        error: e_3_1,
                    };
                } finally {
                    try {
                        _frames_2_1 && !_frames_2_1.done && (_b = _frames_2.return) && _b.call(_frames_2);
                    } finally {
                        if (e_3) throw e_3.error;
                    }
                }
                var clip = new cc.AnimationClip();
                clip.sample = total || clip.sample;
                clip['_duration'] = total_n / clip.sample;
                clip.curveData = {
                    comps: {
                        'cc.Sprite': spriteData,
                    },
                };
                var temp = actionName;
                2 & flag
                    ? 1 == index && (temp = temp.replace('_3', '_1'))
                    : 4 & flag &&
                      1 == index &&
                      (temp = -1 != actionName.indexOf('_0') ? temp.replace('_0', '_3') : temp.replace('_2', '_1'));
                clip.name = temp;
                clip.speed = 1;
                clip.wrapMode = cc.WrapMode.Normal;
                props && (clip.curveData.props = props);
                events && (clip.events = events);
                anime.addClip(clip);
            }
        }
        return anime;
    }
}
export default UIFrame;
