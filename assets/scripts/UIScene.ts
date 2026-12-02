import UIFrame from './UIFrame';
import * as Manager from './Manager';
import Sound from './Sound';
import * as EngineCfg from './EngineCfg';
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
class UIScene extends UIFrame {
    constructor() {
        super(...arguments);
        this.m_name = null;
        this.m_modeling = false;
    }
    _onInit(data) {
        this.m_layers = [];
        this.m_layerStack = [];
        super._onInit(data);
        this.addEventListener('_pushLayer1', (n) => {
            this.m_manager.setLoadProgress(n);
        });
        this.addEventListener('_pushLayer2', (v) => {
            this.m_manager.showLoading(false);
            this._onLoadLayer(v.info, v.data, v.is_model, v.resource);
        });
    }
    _onRelease() {
        Sound.getInstance().stopAllEffects(true);
        Sound.getInstance().stopBgSound();
        for (var _ in this.m_layers) {
            var v = this.m_layers[_];
            v._onRelease();
        }
        super._onRelease();
    }
    transformBgSoundPath(path, data) {
        return null;
    }
    getBackground() {
        return null;
    }
    transformEffectPath(path, data) {
        return null;
    }
    onBack() {
        var idx = this.m_layerStack.length - 1;
        var layer;
        while (idx >= 0) {
            layer = this.getLayer([this.m_layerStack[idx]]);
            if (layer.onBack()) break;
            idx--;
        }
    }
    _haveModel() {
        var e_1, _a;
        try {
            for (var _b = __values(this.m_layerStack), _c = _b.next(); !_c.done; _c = _b.next()) {
                var idx = _c.value;
                if (this.getLayer([idx]).m_isModel) return true;
            }
        } catch (e_1_1) {
            e_1 = {
                error: e_1_1,
            };
        } finally {
            try {
                _c && !_c.done && (_a = _b.return) && _a.call(_b);
            } finally {
                if (e_1) throw e_1.error;
            }
        }
        return false;
    }
    addLayer(info, data, is_model) {
        void 0 === data && (data = null);
        void 0 === is_model && (is_model = false);
        if (is_model) {
            var add = false;
            do {
                if (this._haveModel()) {
                    add = true;
                    break;
                }
                if (!this.m_modeling) {
                    this.m_modeling = true;
                    break;
                }
                add = true;
            } while (false);
            if (add) {
                this.m_layerInfoStack || (this.m_layerInfoStack = []);
                this.m_layerInfoStack.push([info, data]);
                return;
            }
        }
        var res = this.getLoadResByName(info[1]);
        res || (res = this.getResource(info[1]));
        if (res) return this._onLoadLayer(info, data, is_model, res);
        this.m_manager.addCmd(this, EngineCfg.CMDS.PUSH_LAYER, [info, data, is_model]);
        return null;
    }
    removeLayer(info) {
        if (!info) return;
        this._removeLayer(info[0]);
    }
    getLayer(info) {
        var e_2, _a;
        if (!info) return null;
        try {
            for (var _b = __values(this.m_layers), _c = _b.next(); !_c.done; _c = _b.next()) {
                var layer = _c.value;
                if (layer.m_id == info[0]) return layer;
            }
        } catch (e_2_1) {
            e_2 = {
                error: e_2_1,
            };
        } finally {
            try {
                _c && !_c.done && (_a = _b.return) && _a.call(_b);
            } finally {
                if (e_2) throw e_2.error;
            }
        }
        return null;
    }
    hasLayer(info) {
        var e_3, _a;
        if (!info) return false;
        try {
            for (var _b = __values(this.m_layers), _c = _b.next(); !_c.done; _c = _b.next()) {
                var layer = _c.value;
                if (layer.m_id == info[0]) return true;
            }
        } catch (e_3_1) {
            e_3 = {
                error: e_3_1,
            };
        } finally {
            try {
                _c && !_c.done && (_a = _b.return) && _a.call(_b);
            } finally {
                if (e_3) throw e_3.error;
            }
        }
        return false;
    }
    getTopLayer() {
        if (this.m_layerStack.length < 1) return null;
        var idx = this.m_layerStack[this.m_layerStack.length - 1];
        return this.getLayer([idx]);
    }
    _removeLayer(idx) {
        for (var i = 0; i < this.m_layerStack.length; i++)
            if (this.m_layerStack[i] == idx) {
                this.m_layerStack.splice(i, 1);
                break;
            }
        var layer = null;
        for (var i = 0; i < this.m_layers.length; i++) {
            var layer2 = this.m_layers[i];
            if (layer2.m_id == idx) {
                layer = layer2;
                this.m_layers.splice(i, 1);
                break;
            }
        }
        if (!layer) return;
        var type = layer['m_animeType'];
        do {
            var node = layer.node;
            if (node.childrenCount < 2);
            else {
                var n = node.children[1];
                if (type == EngineCfg.LAYER_ANIME.FALLING) {
                    cc.tween(n)
                        .to(
                            0.4,
                            {
                                y: this.node.height,
                            },
                            {
                                easing: 'backOut',
                            },
                        )
                        .call(() => {
                            this._removeLayerOver(layer);
                        })
                        .start();
                    break;
                }
                if (type == EngineCfg.LAYER_ANIME.SCALE_DEATH) {
                    var pos = layer['m_bornPoint'];
                    if (!pos) {
                        var size = node.getContentSize();
                        pos = cc.v3(size.width / 2, size.height / 2, 0);
                    }
                    cc.tween(n)
                        .to(0.1, {
                            x: pos.x,
                            y: pos.y,
                            scale: 0.1,
                            opacity: 88,
                        })
                        .call(() => {
                            this._removeLayerOver(layer);
                        })
                        .start();
                    break;
                }
            }
            this._removeLayerOver(layer);
        } while (false);
    }
    _removeLayerOver(layer) {
        var model = layer.m_isModel;
        this._releaseLayer(layer);
        do {
            if (!model) break;
            if (!this.m_layerInfoStack || this.m_layerInfoStack.length < 1) break;
            var ary = this.m_layerInfoStack.shift();
            this.addLayer(ary[0], ary[1], true);
        } while (false);
    }
    _releaseLayer(layer) {
        layer._onRelease();
        layer.node.destroy();
    }
    _onLoadLayer(info, data, is_model, resource) {
        var index = info[0];
        var path = info[1];
        var layer = cc.instantiate(resource);
        layer.parent = this.node;
        var idx = path.lastIndexOf('/');
        if (-1 != idx) {
            idx++;
            path = path.substring(idx);
        }
        var layerx = layer.getComponent(path);
        layerx.m_id = index;
        layerx.m_scene = this;
        layerx.m_name = path;
        layerx.m_isModel = is_model;
        this.hasLayer(info) && this.removeLayer(info);
        this.m_layers.push(layerx);
        this.m_layerStack.push(index);
        layerx.node.getComponent(cc.Widget) || layerx.node.addComponent(cc.Widget);
        var widget = layerx.node.getComponent(cc.Widget);
        widget.isAlignTop = widget.isAlignBottom = widget.isAlignLeft = widget.isAlignRight = true;
        widget.top = 0;
        widget.bottom = widget.left = widget.right = 0;
        this._updateAlignment(layerx.node);
        this.m_manager.onInitLayer(layerx);
        info.length > 2 && (layerx['m_animeType'] = info[2]);
        layerx._onInit(data);
        this.m_modeling = false;
        return layerx;
    }
    _updateAlignment(node) {
        var e_4, _a;
        do {
            var widget = node.getComponent(cc.Widget);
            widget && widget.updateAlignment();
            if (node.childrenCount < 1) break;
            var nodes = node.children;
            try {
                for (
                    var nodes_1 = ((e_4 = void 0), __values(nodes)), nodes_1_1 = nodes_1.next();
                    !nodes_1_1.done;
                    nodes_1_1 = nodes_1.next()
                ) {
                    var node2 = nodes_1_1.value;
                    this._updateAlignment(node2);
                }
            } catch (e_4_1) {
                e_4 = {
                    error: e_4_1,
                };
            } finally {
                try {
                    nodes_1_1 && !nodes_1_1.done && (_a = nodes_1.return) && _a.call(nodes_1);
                } finally {
                    if (e_4) throw e_4.error;
                }
            }
        } while (false);
    }
    pushLayer(info, data, is_model) {
        var url = info[1];
        var resource = cc.loader.getRes(url);
        if (resource) this._onLoadLayer(info, data, is_model, resource);
        else {
            this.m_manager.showLoading(true);
            cc.loader.loadRes(
                url,
                cc.Prefab,
                function (completedCount, totalCount, item) {
                    var n = completedCount / totalCount;
                    Manager.getManager().dispatchEvent('_pushLayer1', n, true);
                },
                (error, resource) => {
                    if (error) return;
                    this.dispatchEvent(
                        '_pushLayer2',
                        {
                            info: info,
                            data: data,
                            is_model: is_model,
                            resource: resource,
                        },
                        true,
                    );
                },
            );
        }
    }
    onBackHomeEvent(data) {}
    tcpGameOverIdx() {
        return -1;
    }
}
export default UIScene;
