const defaultsDeep = require('lodash.defaultsdeep');
const path = require('path');
const webpack = require('webpack');

// Plugins
const CopyWebpackPlugin = require('copy-webpack-plugin');

// PostCss
const autoprefixer = require('autoprefixer');
const postcssVars = require('postcss-simple-vars');
const postcssImport = require('postcss-import');

const STATIC_PATH = process.env.STATIC_PATH || '/static';
const {APP_NAME} = require('./src/lib/brand');

module.exports = {
    entry: './src/index.js',
    mode: 'production',
    target: 'web',
    output: {
        path: path.resolve(__dirname, 'dist'),
        filename: 'turbowarp-gui.js',
        library: 'TurbowarpGUI',
        libraryTarget: 'umd',
        globalObject: 'this',
        publicPath: '/lib/'
    },
    resolve: {
        symlinks: false,
        alias: {
            'text-encoding$': path.resolve(__dirname, 'src/lib/tw-text-encoder')
        }
    },
    module: {
        rules: [
            {
                test: /\.jsx?$/,
                loader: 'babel-loader',
                include: [
                    path.resolve(__dirname, 'src'),
                    /node_modules[\\/]scratch-[^\\/]+[\\/]src/,
                    /node_modules[\\/](htmlparser2|domhandler|domutils|dom-serializer|entities)[\\/]/,
                    /node_modules[\\/]pify/,
                    /node_modules[\\/]@vernier[\\/]godirect/
                ],
                options: {
                    // Explicitly disable babelrc so we don't catch various config
                    // in much lower dependencies.
                    babelrc: false,
                    overrides: [{
                        test: [
                            path.resolve(__dirname, 'src'),
                            /node_modules[\\/]scratch-paint[\\/]src/
                        ],
                        plugins: [
                            ['formatjs', {
                                onMsgExtracted: (filename, messages) => {
                                    if (messages.length === 0) return;
                                    const outputPath = path.join(
                                        __dirname, 'translations/messages', path.relative(__dirname, filename)
                                    ).replace(/\.jsx?$/, '.json');
                                    fs.mkdirSync(path.dirname(outputPath), {recursive: true});
                                    fs.writeFileSync(outputPath, JSON.stringify(messages, null, 2));
                                }
                            }]
                        ]
                    }],
                    presets: [
                        '@babel/preset-env',
                        ['@babel/preset-react', {runtime: 'classic'}]
                    ]
                }
            },
            {
                test: /\.css$/,
                use: [{
                    loader: 'style-loader'
                }, {
                    loader: 'css-loader',
                    options: {
                        modules: {
                            localIdentName: '[name]_[local]_[hash:base64:5]',
                            namedExport: false,
                            exportLocalsConvention: 'camelCase'
                        },
                        importLoaders: 1,
                        sourceMap: false
                    }
                }, {
                    loader: 'postcss-loader',
                    options: {
                        postcssOptions: {
                            plugins: [
                                postcssImport,
                                postcssVars,
                                autoprefixer
                            ]
                        }
                    }
                }]
            },
            {
                resourceQuery: /raw/,
                type: 'asset/source'
            },
            {
                test: /\.(svg|png|wav|mp3|gif|jpg|woff2|hex)$/,
                type: 'asset',
                parser: {
                    dataUrlCondition: {
                        maxSize: 2048
                    }
                },
                generator: {
                    filename: 'static/assets/[contenthash][ext]'
                }
            },
        ],
    },
    optimization: {
        minimizeOptions: {
            javascript: {
                ecma: 2017,
                compress: {passes: 2}
            }
        },
        splitChunks: {
            chunks: 'all',
            minChunks: 2,
            minSize: 50000,
            maxInitialRequests: 5
        }
    },
    plugins: [
        new CopyWebpackPlugin({
            patterns: [
                {
                    from: 'node_modules/scratch-blocks/media',
                    to: 'static/blocks-media/default',
                },
                {
                    from: 'node_modules/scratch-blocks/media',
                    to: 'static/blocks-media/high-contrast',
                },
                {
                    from: 'src/lib/themes/blocks/high-contrast-media/blocks-media',
                    to: 'static/blocks-media/high-contrast',
                    force: true,
                },
            ],
        }),
    ],
};
