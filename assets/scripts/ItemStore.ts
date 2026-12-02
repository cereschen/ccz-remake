import * as Config from './Config';
import Item from './Item';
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
class ItemStore {
    constructor() {
        this._contain = {};
    }
    save(ary) {
        var e_1, _a;
        for (var key in this._contain) {
            var value = this._contain[key];
            if (value.category == Config.ITEM_CATEGORY.PROPERTY) {
                var ary2 = [];
                value.item.save(ary2);
                ary.push(ary2);
                continue;
            }
            var items = value.items;
            try {
                for (
                    var items_1 = ((e_1 = void 0), __values(items)), items_1_1 = items_1.next();
                    !items_1_1.done;
                    items_1_1 = items_1.next()
                ) {
                    var item = items_1_1.value;
                    var ary2 = [];
                    item.save(ary2);
                    ary.push(ary2);
                }
            } catch (e_1_1) {
                e_1 = {
                    error: e_1_1,
                };
            } finally {
                try {
                    items_1_1 && !items_1_1.done && (_a = items_1.return) && _a.call(items_1);
                } finally {
                    if (e_1) throw e_1.error;
                }
            }
        }
    }
    allItem(flag) {
        var e_2, _a;
        var ret = [];
        for (var key in this._contain) {
            var data = this._contain[key];
            var category = data.category;
            var flag2 = 0;
            switch (category) {
                case Config.ITEM_CATEGORY.WEAPONS:
                    flag2 |= Config.ITEM_CATEGORY_FLAG.WEAPONS;
                    break;
                case Config.ITEM_CATEGORY.ARMOR:
                    flag2 |= Config.ITEM_CATEGORY_FLAG.ARMOR;
                    break;
                case Config.ITEM_CATEGORY.AUXILIARY:
                    flag2 |= Config.ITEM_CATEGORY_FLAG.AUXILIARY;
                    break;
                case Config.ITEM_CATEGORY.PROPERTY:
                    flag2 |= Config.ITEM_CATEGORY_FLAG.PROPERTY;
            }
            if (0 == (flag & flag2)) continue;
            if (category == Config.ITEM_CATEGORY.PROPERTY) ret.push(data.item);
            else {
                var items = data.items;
                try {
                    for (
                        var items_2 = ((e_2 = void 0), __values(items)), items_2_1 = items_2.next();
                        !items_2_1.done;
                        items_2_1 = items_2.next()
                    ) {
                        var item = items_2_1.value;
                        ret.push(item);
                    }
                } catch (e_2_1) {
                    e_2 = {
                        error: e_2_1,
                    };
                } finally {
                    try {
                        items_2_1 && !items_2_1.done && (_a = items_2.return) && _a.call(items_2);
                    } finally {
                        if (e_2) throw e_2.error;
                    }
                }
            }
        }
        return ret;
    }
    static createWithData(ary2) {
        var e_3, _a;
        var w = new ItemStore();
        try {
            for (var ary2_1 = __values(ary2), ary2_1_1 = ary2_1.next(); !ary2_1_1.done; ary2_1_1 = ary2_1.next()) {
                var v = ary2_1_1.value;
                w.push(Item.createWithData(v));
            }
        } catch (e_3_1) {
            e_3 = {
                error: e_3_1,
            };
        } finally {
            try {
                ary2_1_1 && !ary2_1_1.done && (_a = ary2_1.return) && _a.call(ary2_1);
            } finally {
                if (e_3) throw e_3.error;
            }
        }
        return w;
    }
    delById(id) {
        var key = String(id);
        if (!this._contain.hasOwnProperty(key)) return;
        var data = this._contain[key];
        if (data.category == Config.ITEM_CATEGORY.PROPERTY) delete this._contain[key];
        else {
            var items = this._contain.items;
            items.pop();
            items.length < 1 && delete this._contain[key];
        }
    }
    del(item) {
        var e_4, _a;
        var key = String(item.id());
        if (!this._contain.hasOwnProperty(key)) return;
        var data = this._contain[key];
        if (data.category == Config.ITEM_CATEGORY.PROPERTY) delete this._contain[key];
        else {
            var items = data.items;
            var idx = 0;
            try {
                for (
                    var items_3 = __values(items), items_3_1 = items_3.next();
                    !items_3_1.done;
                    items_3_1 = items_3.next()
                ) {
                    var item2 = items_3_1.value;
                    if (item2 == item) {
                        items.splice(idx, 1);
                        break;
                    }
                    idx++;
                }
            } catch (e_4_1) {
                e_4 = {
                    error: e_4_1,
                };
            } finally {
                try {
                    items_3_1 && !items_3_1.done && (_a = items_3.return) && _a.call(items_3);
                } finally {
                    if (e_4) throw e_4.error;
                }
            }
            items.length < 1 && delete this._contain[key];
        }
    }
    countItem1(itemId) {
        var cn = 0;
        do {
            var key = String(itemId);
            if (!this._contain.hasOwnProperty(key)) break;
            var data = this._contain[key];
            if (data.category <= Config.ITEM_CATEGORY.AUXILIARY) {
                cn = data.items.length;
                break;
            }
            var item1 = data.item;
            cn = item1.count();
        } while (false);
        return cn;
    }
    hasProperty() {
        var ret = false;
        for (var key in this._contain) {
            var data = this._contain[key];
            if (data.category == Config.ITEM_CATEGORY.PROPERTY) {
                ret = true;
                break;
            }
        }
        return ret;
    }
    push(item) {
        do {
            if (!item) break;
            var key = String(item.id());
            var category = item.category();
            var isProperty = category == Config.ITEM_CATEGORY.PROPERTY;
            if (!this._contain.hasOwnProperty(key)) {
                this._contain[key] = isProperty
                    ? {
                          category: category,
                          item: item,
                      }
                    : {
                          category: category,
                          items: [item],
                      };
                break;
            }
            var contain = this._contain[key];
            if (category == Config.ITEM_CATEGORY.PROPERTY) {
                contain.item.addCount(item.count());
                break;
            }
            contain.items.push(item);
        } while (false);
    }
    remove(item) {
        var e_5, _a;
        do {
            var key = String(item.id());
            if (!this._contain.hasOwnProperty(key)) break;
            var data = this._contain[key];
            if (data.category == Config.ITEM_CATEGORY.PROPERTY) {
                item = data.item;
                item.addCount(-1);
                item.count() < 1 && delete this._contain[key];
            } else {
                var items = data.items;
                var n = 0;
                try {
                    for (
                        var items_4 = ((e_5 = void 0), __values(items)), items_4_1 = items_4.next();
                        !items_4_1.done;
                        items_4_1 = items_4.next()
                    ) {
                        var item2 = items_4_1.value;
                        if (item2 == item) {
                            items.splice(n, 1);
                            break;
                        }
                        n++;
                    }
                } catch (e_5_1) {
                    e_5 = {
                        error: e_5_1,
                    };
                } finally {
                    try {
                        items_4_1 && !items_4_1.done && (_a = items_4.return) && _a.call(items_4);
                    } finally {
                        if (e_5) throw e_5.error;
                    }
                }
                items.length < 1 && delete this._contain[key];
            }
        } while (false);
    }
    item(id, lv) {
        var e_6, _a;
        void 0 === lv && (lv = 0);
        var item;
        do {
            var key = String(id);
            if (!this._contain.hasOwnProperty(key)) break;
            var data = this._contain[key];
            if (data.category == Config.ITEM_CATEGORY.PROPERTY) item = data.item;
            else {
                var items = data.items;
                items.sort(function (a, b) {
                    return b.lv() - a.lv();
                });
                try {
                    for (
                        var items_5 = ((e_6 = void 0), __values(items)), items_5_1 = items_5.next();
                        !items_5_1.done;
                        items_5_1 = items_5.next()
                    ) {
                        var item2 = items_5_1.value;
                        if (lv > 0 && item2.lv() > lv) continue;
                        item = item2;
                        break;
                    }
                } catch (e_6_1) {
                    e_6 = {
                        error: e_6_1,
                    };
                } finally {
                    try {
                        items_5_1 && !items_5_1.done && (_a = items_5.return) && _a.call(items_5);
                    } finally {
                        if (e_6) throw e_6.error;
                    }
                }
            }
        } while (false);
        return item;
    }
}
export default ItemStore;
