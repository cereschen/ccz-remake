import UserDefault from './UserDefault';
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
class Sound {
    constructor() {
        this.m_musicOn = true;
        this.m_soundOn = true;
        this.m_ud = null;
        this._bgSoundRes = null;
        this.m_effectFlag = null;
        this._loopEffs = [];
        this.m_ud = UserDefault.getInstance();
        this.m_effectFlag = {};
        cc.audioEngine.setMusicVolume(this.getMusicVolume());
        cc.audioEngine.setEffectsVolume(this.getEffectsVolume());
        this.m_musicOn = 1 == this.m_ud.getIntegerForKey('musicon', 1);
        this.m_soundOn = 1 == this.m_ud.getIntegerForKey('soundon', 1);
    }
    static getInstance() {
        Sound.m_instance || (Sound.m_instance = new Sound());
        return Sound.m_instance;
    }
    getMusicON() {
        return this.m_musicOn;
    }
    getEffectON() {
        return this.m_soundOn;
    }
    setMusicON(on) {
        do {
            if (this.m_musicOn == on) break;
            this.m_musicOn = on;
            this.m_ud.setIntegerForKey('musicon', on ? 1 : 0);
            if (on) {
                this._bgSoundRes && cc.audioEngine.playMusic(this._bgSoundRes, true);
                break;
            }
            this._bgSoundRes && cc.audioEngine.stopMusic();
        } while (false);
    }
    setEffectON(on) {
        do {
            if (this.m_soundOn == on) break;
            this.m_soundOn = on;
            this.m_ud.setIntegerForKey('soundon', on ? 1 : 0);
            on || cc.audioEngine.stopAllEffects();
        } while (false);
    }
    setMusicVolume(volume) {
        cc.audioEngine.setMusicVolume(volume);
        this.m_ud.setFloatForKey('musicVolume', volume);
    }
    getMusicVolume() {
        return this.m_ud.getFloatForKey('musicVolume', 0.5);
    }
    getEffectsVolume() {
        return this.m_ud.getFloatForKey('soundVolume', 1);
    }
    setEffectsVolume(volume) {
        cc.audioEngine.setEffectsVolume(volume);
        this.m_ud.setFloatForKey('soundVolume', volume);
    }
    PlayBgSound(source) {
        this._bgSoundRes = source;
        if (!this.m_musicOn) return;
        return cc.audioEngine.playMusic(source, true);
    }
    stopBgSound() {
        this._bgSoundRes = null;
        cc.audioEngine.stopMusic();
    }
    playEffect(source, isLoop) {
        void 0 === isLoop && (isLoop = false);
        if (!this.m_soundOn) return;
        var name = source.name;
        this.m_effectFlag[name] || (this.m_effectFlag[name] = 0);
        var now = new Date().getTime();
        if (now - this.m_effectFlag[name] < 100) return;
        this.m_effectFlag[name] = now;
        var idx = cc.audioEngine.playEffect(source, isLoop);
        isLoop && this._loopEffs.push(idx);
    }
    stopEffect(nSoundId) {
        void 0 == nSoundId || null == nSoundId || cc.audioEngine.stopEffect(nSoundId);
    }
    stopAllEffects(force) {
        var e_1, _a;
        void 0 === force && (force = false);
        if (force) cc.audioEngine.stopAllEffects();
        else
            try {
                for (var _b = __values(this._loopEffs), _c = _b.next(); !_c.done; _c = _b.next()) {
                    var v = _c.value;
                    cc.audioEngine.stopEffect(v);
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
        this._loopEffs = [];
    }
    getBackMusic() {
        return this._bgSoundRes;
    }
    isPlaying() {
        return cc.audioEngine.isMusicPlaying();
    }
    static m_instance = null;
}
export default Sound;
