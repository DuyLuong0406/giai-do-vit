'use strict';

exports.methods = {
  async openPanel() {
    await Editor.Panel.open('gearbox-lab');
  },
};

exports.load = function load() {};
exports.unload = function unload() {};
