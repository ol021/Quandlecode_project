import * as vscode from 'vscode';
import * as Parser from 'web-tree-sitter';

let parser: Parser.Parser;

console.log("parser created");

//parser.setLanguage(
	//Python as unknown as Parser.Language
//);

async function initializeParser() {

	console.log("before init");

	await Parser.Parser.init();

	console.log(Object.keys(Parser));

	console.log("after init");

	parser = new Parser.Parser();

	console.log("parser created");
}

export function activate(
	context: vscode.ExtensionContext
) {

	console.log("QUANDLECODE ACTIVATED");

	const disposable =
		vscode.commands.registerCommand(
			'quandlecode.openFlowchart',
			async () => {

				await initializeParser();

				console.log("Parser ready");

				const panel =
					vscode.window.createWebviewPanel(
						'flowchart',
						'QuandleCode',
						vscode.ViewColumn.Beside,
						{
							enableScripts: true
						}
					);

				panel.webview.html =
					getWebviewContent();

				// Parse immediately
				updateParseTree(panel);

				// Re-parse whenever file changes
				const changeListener =
					vscode.workspace.onDidChangeTextDocument(
						() => {

							updateParseTree(panel);

						}
					);

				// Clean up
				panel.onDidDispose(() => {

					changeListener.dispose();

				});
			}
		);

	context.subscriptions.push(
		disposable
	);
}

function updateParseTree(
	panel: vscode.WebviewPanel
){

	// const editor =
	// 	vscode.window.activeTextEditor;

	// if(!editor){
	// 	return;
	// }

	// try{

	// 	const sourceCode =
	// 		editor.document.getText();

	// 	const tree =
	// 		parser.parse(sourceCode);

	// 	panel.webview.postMessage({
	// 		type: "treeUpdate",
	// 		tree: tree.rootNode.toString()
	// 	});

	// }
	// catch(error){

	// 	panel.webview.postMessage({
	// 		type: "treeUpdate",
	// 		tree: String(error)
	// 	});

	// }
	panel.webview.postMessage({
		type: "treeUpdate",
		tree: "Web Tree-sitter loaded successfully"
	});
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
			}
		</style>
	</head>

	<body>

		<h1>QuandleCode</h1>

		<h3>Python Parse Tree</h3>

		<pre id="tree">
Open a Python file...
		</pre>

		<script>

			window.addEventListener(
				"message",
				event => {

					const msg =
						event.data;

					if(
						msg.type ===
						"treeUpdate"
					){

						document
							.getElementById("tree").textContent =
								msg.tree;

					}
				}
			);

		</script>

	</body>
	</html>
	`;
}

export function deactivate() {}