import UIScene from './UIScene';
import * as Config from './Config';
const { ccclass, property } = cc._decorator;
@ccclass
class Welcome extends UIScene {
    constructor() {
        super(...arguments);
    }
    onCreate(data) {
        this.replaceScene(Config.STAGE.LOGIN_SCENE);
    }
}
export default Welcome;
