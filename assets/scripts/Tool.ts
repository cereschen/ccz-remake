const { ccclass, property } = cc._decorator;
@ccclass
class Tool {
    constructor() {}
    static len(obj) {
        var n = 0;
        for (var key in obj) n++;
        return n;
    }
    static clone(obj) {
        if (null == obj || 'object' != typeof obj) return obj;
        if (obj instanceof cc.Node) return obj;
        if (obj instanceof Array) {
            var copy = [];
            for (var i = 0, len = obj.length; i < len; ++i) copy[i] = Tool.clone(obj[i]);
            return copy;
        }
        if (obj instanceof Object) {
            var copy = {};
            for (var attr in obj) obj.hasOwnProperty(attr) && (copy[attr] = Tool.clone(obj[attr]));
            return copy;
        }
    }
    static random(a, b) {
        if (a == b) return a;
        var sub = b + 1 - a;
        return (Math.floor(Math.random() * (100 + sub)) % sub) + a;
    }
}
export default Tool;
