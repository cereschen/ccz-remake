import PyManager from './PyManager';
import { createCoroutine } from './CoroutineHelper';
var delegate;
async function RControlScript(helper) {
    const data = await helper.wait();
    delegate = data.delegate;
    let params = [];
    if (data.hasOwnProperty('params')) params = data.params;
    let manager = delegate.scriptInfo();
    helper = data.helper;
    if (manager) {
        manager.setHelper(helper);
    } else {
        const filename = data.filename;
        delegate.loadBinFile(filename, helper);
        const bin = await helper.wait();
        manager = new PyManager(helper);
        delegate.setPyManager(manager);
        manager.loadBin(bin);
        delegate.setScriptInfo(manager);
    }
    let argv;
    if (data.hasOwnProperty('argv')) argv = data['argv'];
    manager.reset();
    manager.setArgv(argv);
    let func_name = '';
    if (data.hasOwnProperty('func_name')) func_name = data.func_name;
    manager.call(func_name, params);
    while (manager.running()) {
        manager.run();
        if (manager.pauseState()) {
            manager._setIsPause();
            await helper.wait();
        }
    }
    if (data.func) data.func(manager.ret());
    manager.reset();
}
export { RControlScript };
