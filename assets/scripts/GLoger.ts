class GLoger {
    constructor() {
        this._option = {
            enable: true,
            debugLog: true,
        };
    }
    init(option) {
        this._option = option;
    }
    info() {
        var args = [];
        for (var _i = 0; _i < arguments.length; _i++) args[_i] = arguments[_i];
        this._option && this._option.enable && console.log.apply(null, args);
    }
    debugTest() {
        return this._option && this._option.enable && this._option.debugLog;
    }
    debug() {
        var args = [];
        for (var _i = 0; _i < arguments.length; _i++) args[_i] = arguments[_i];
        this.debugTest() && console.log.apply(null, args);
    }
    warn() {
        var args = [];
        for (var _i = 0; _i < arguments.length; _i++) args[_i] = arguments[_i];
        this._option && this._option.enable && console.warn.apply(null, args);
    }
    error() {
        var args = [];
        for (var _i = 0; _i < arguments.length; _i++) args[_i] = arguments[_i];
        this._option && this._option.enable && console.error.apply(null, args);
    }
    object() {
        var args = [];
        for (var _i = 0; _i < arguments.length; _i++) args[_i] = arguments[_i];
        this._option && this._option.enable && console.table(args);
    }
}
export default new GLoger();
