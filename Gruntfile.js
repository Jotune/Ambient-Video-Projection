/*global module:false*/
module.exports = function (grunt) {

	var path = require('path');
	var browsers = ['chrome', 'opera', 'firefox'];
	var pkg = grunt.file.readJSON('src/manifests/chrome.json');
	var version = pkg.version;
	var runtimeFiles = [
		'src/Ambivid.js',
		'src/player.css',
		'src/icons/icon.png',
		'src/icons/icon16.png',
		'src/icons/icon32.png',
		'src/icons/icon48.png',
		'src/icons/icon64.png',
		'src/icons/icon128.png'
	];

	function buildFiles(browser) {
		var dest = 'build/' + browser + '/';
		var files = [{
			src: 'src/manifests/' + browser + '.json',
			dest: dest + 'manifest.json'
		}];
		runtimeFiles.forEach(function (file) {
			files.push({
				src: file,
				dest: dest + path.basename(file)
			});
		});
		return files;
	}

	var copyTargets = {};
	var compressTargets = {};
	var tasks = [];

	browsers.forEach(function (browser) {
		copyTargets[browser] = {
			files: buildFiles(browser)
		};
		compressTargets[browser] = {
			options: {
				archive: 'dist/Ambivid-' + version + '-' + browser + '.zip'
			},
			files: [{
				expand: true,
				cwd: 'build/' + browser + '/',
				src: ['*'],
				dest: ''
			}]
		};
		tasks.push('copy:' + browser);
		tasks.push('compress:' + browser);
	});

	grunt.initConfig({
		copy: copyTargets,
		compress: compressTargets
	});

	grunt.loadNpmTasks('grunt-contrib-copy');
	grunt.loadNpmTasks('grunt-contrib-compress');

	grunt.registerTask('default', tasks);

};
