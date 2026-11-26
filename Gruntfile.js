/*global module:false*/
module.exports = function (grunt) {

    // Project configuration.
    grunt.initConfig({
        // Metadata.
        pkg: grunt.file.readJSON('manifest.json'),
        banner: '/*! <%= pkg.name || pkg.name %> - v<%= pkg.version %> - ' +
          '<%= grunt.template.today("yyyy-mm-dd") %>\n' +
          '<%= pkg.homepage_url ? "* " + pkg.homepage_url + "\\n" : "" %>' +
          '* Copyright (c) <%= grunt.template.today("yyyy") %> <%= pkg.author %>;' + ' */\n',
        //' Licensed <%= _.pluck(pkg.licenses, "type").join(", ") %> */\n',
        // Task configuration.
        uglify: {
            options: {
                banner: '<%= banner %>',
                preserveComments: false,
                mangle: true
            },
            dist: {
                files: {
                    'release/Ambivid.js': 'Ambivid.js',
                    'release/background.js': 'background.js'
                }
            }
        },
        cssmin: {
            dist: {
                files: {
                    'release/player.css': 'player.css'
                }
            }
        },
        bump: {
            options: {
                files: ['manifest.json'],
                commit: false,
                createTag: false,
                push: false
            }
        },
        copy: {
            main: {
                files: [{
                    src: 'manifest.json',
                    dest: 'release/manifest.json'
                },
				{
					src: 'icon.png',
					dest: 'release/icon.png'
				},
				{
					src: 'icon64.png',
					dest: 'release/icon64.png'
				}]
            }
        },
        compress: {
            main: {
                options: {
                    archive: 'published/Ambivid_' + grunt.template.today('yyyy-mm-dd-HH-MM') + '.zip'
                },
                cwd: "release/",
                src: ['*'],
                dest: '/'
            }
        }
    });

    // These plugins provide necessary tasks.
    grunt.loadNpmTasks('grunt-contrib-uglify');
    grunt.loadNpmTasks('grunt-contrib-cssmin');
   
    grunt.loadNpmTasks('grunt-contrib-copy');
    grunt.loadNpmTasks('grunt-contrib-compress');

    // Default task.
    grunt.registerTask('default', ['uglify', 'cssmin', 'copy', 'compress']);

};
