/*global module:false*/
module.exports = function (grunt) {

	var browsers = ['chrome', 'opera', 'firefox'];
	var pkg = grunt.file.readJSON('manifests/chrome.json');
	var version = pkg.version;
	var runtimeFiles = [
		'Ambivid.js',
		'player.css',
		'icon.png',
		'icon16.png',
		'icon32.png',
		'icon48.png',
		'icon64.png',
		'icon128.png'
	];

	function buildFiles(browser) {
		var dest = 'build/' + browser + '/';
		var files = [{
			src: 'manifests/' + browser + '.json',
			dest: dest + 'manifest.json'
		}];
		runtimeFiles.forEach(function (file) {
			files.push({
				src: file,
				dest: dest + file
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
