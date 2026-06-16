import * as vscode from 'vscode';
import Parser from 'tree-sitter';
import Python from 'tree-sitter-python';

const parser = new Parser();
parser.setLanguage(Python as unknown as Parser.Language);

export function activate(context: vscode.ExtensionContext) {

	console.log("QUANDLECODE ACTIVATED");

	const disposable = vscode.commands.registerCommand(
		'quandlecode.openFlowchart',
		() => {

			const panel = vscode.window.createWebviewPanel(
				'flowchart',
				'QuandleCode',
				vscode.ViewColumn.Beside,
				{
					enableScripts: true
				}
			);

			panel.webview.html = getWebviewContent();

			// Initial update
			updatePanel(panel);

			// Update whenever the document changes
			const changeListener =
				vscode.workspace.onDidChangeTextDocument(() => {

					updatePanel(panel);

				});

			// Update when user switches editors
			const editorListener =
				vscode.window.onDidChangeActiveTextEditor(() => {

					updatePanel(panel);

				});

			panel.onDidDispose(() => {

				changeListener.dispose();
				editorListener.dispose();

			});
		}
	);

	context.subscriptions.push(disposable);
}

function updatePanel(
	panel: vscode.WebviewPanel
){

	const editor =
		vscode.window.activeTextEditor;

	if(!editor){
		return;
	}

	const sourceCode =
		editor.document.getText();

	try{

		const tree =
			parser.parse(sourceCode);

		panel.webview.postMessage({

			type: "update",

			code: sourceCode,

			tree: tree.rootNode.toString(),

			rootType: tree.rootNode.type

		});

	}
	catch(error){

		panel.webview.postMessage({

			type: "update",

			code: sourceCode,

			tree: String(error),

			rootType: "ERROR"

		});

	}
}

function getWebviewContent(): string {

	return `
	<!DOCTYPE html>
	<html>

	<head>

		<meta charset="UTF-8">

		<style>

			body{
				font-family:sans-serif;
				padding:20px;
			}

			pre{
				border:1px solid #ccc;
				padding:10px;
				white-space:pre-wrap;
				overflow:auto;
				max-height:300px;
			}

		</style>

	</head>

	<body>

		<h1>QuandleCode</h1>

		<h2>Source Code</h2>

		<pre id="code">
Open a Python file...
		</pre>

		<h2>Parse Tree</h2>

		<pre id="tree">
No parse tree yet...
		</pre>

		<h2>Tree Information</h2>

		<div id="info">
			Root Type:
		</div>

		<script>

			window.addEventListener(
				"message",
				event => {

					const msg =
						event.data;

					if(msg.type === "update"){

						document
							.getElementById("code")
							textContent =
								msg.code;

						document
							.getElementById("tree")
							.textContent =
								msg.tree;

						document
							.getElementById("info")
							.textContent =
								"Root Type: " +
								msg.rootType;
					}
				}
			);

		</script>

	</body>
	</html>
	`;
}

export function deactivate() {}