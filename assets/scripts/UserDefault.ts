class UserDefault {
    constructor() {}
    static getInstance() {
        UserDefault.m_instance || (UserDefault.m_instance = new UserDefault());
        return UserDefault.m_instance;
    }
    setStringForKey(key, val) {
        cc.sys.localStorage.setItem(key, val);
    }
    getStringForKey(key, def) {
        var val = cc.sys.localStorage.getItem(key);
        val = null == val ? def : String(val);
        return val;
    }
    setIntegerForKey(key, val) {
        cc.sys.localStorage.setItem(key, val);
    }
    getIntegerForKey(key, def) {
        var val = cc.sys.localStorage.getItem(key);
        if (null == val) return def;
        val = Number(val);
        return val;
    }
    deleteValueForKey(key) {
        cc.sys.localStorage.removeItem(key);
    }
    setFloatForKey(key, f) {
        this.setStringForKey(key, f.toString());
    }
    getFloatForKey(key, def) {
        return parseFloat(this.getStringForKey(key, def.toString()));
    }
    static m_instance = null;
}
export default UserDefault;
