// The module 'vscode' contains the VS Code extensibility API
// Import the module and reference it with the alias vscode in your code below
import * as vscode from 'vscode';


//const parser = new Parser();
// parser.setLanguage(Python as unknown as Parser.Language);

// This method is called when your extension is activated
// Your extension is activated the very first time the command is executed
export function activate(context: vscode.ExtensionContext) {

	// // Use the console to output diagnostic information (console.log) and errors (console.error)
	// // This line of code will only be executed once when your extension is activated
	// console.log('Congratulations, your extension "quandlecode" is now active!');

	// // The command has been defined in the package.json file
	// // Now provide the implementation of the command with registerCommand
	// // The commandId parameter must match the command field in package.json
	// const disposable = vscode.commands.registerCommand('quandlecode.helloWorld', () => {
	// 	// The code you place here will be executed every time your command is executed
	// 	// Display a message box to the user
	// 	vscode.window.showInformationMessage('Hello World from QuandleCode!');
	// });

	console.log("QUANDLECODE ACTIVATED");
	
	const disposable = vscode.commands.registerCommand(
		'quandlecode.openFlowchart',
		() => {

			// Remember the editor that was open
			const editor = vscode.window.activeTextEditor;

			const panel = vscode.window.createWebviewPanel(
				'flowchart',
				'QuandleCode',
				vscode.ViewColumn.Beside,
				{
					enableScripts: true
				}
			);

			panel.webview.html = getWebviewContent();

			panel.webview.onDidReceiveMessage(
				async (message) => {
					
					console.log("MESSAGE RECEIVED", message);

					if(message.type === "insertText"){
		
						if(!editor){
							vscode.window.showErrorMessage(
								"No editor was open when QuandleCode started."
							);
							return;
						}

						const document = editor.document;

						// last position in file
						const end =
							document.lineAt(
								document.lineCount - 1
							).range.end;
			
						await editor.edit(editBuilder => {
			
							editBuilder.insert(
								end,
								"\n// Inserted by QuandleCode\n"
							);
			
						});

						console.log("Text inserted");

						// await editor.edit(editBuilder => {

						// 	editBuilder.replace(
						// 		editor.selection,
						// 		"REPLACED"
						// 	);
				
						// });
				
						// console.log("Text replaced");

						return;
					}

					if(message.type === "swapSelections"){

						if(!editor){
							vscode.window.showErrorMessage(
								"No editor was open when QuandleCode started."
							);
							return;
						}
					
						const selections =
							editor.selections;
					
						if(selections.length !== 2){
					
							vscode.window.showErrorMessage(
								"Select exactly two regions."
							);
					
							return;
						}
					
						let first =
							selections[0];
					
						let second =
							selections[1];
					
						if(first.start.isAfter(second.start)){
							[first, second] =
								[second, first];
						}
					
						const firstText =
							editor.document.getText(first);
					
						const secondText =
							editor.document.getText(second);
					
						await editor.edit(editBuilder => {
					
							editBuilder.replace(
								second,
								firstText
							);
					
							editBuilder.replace(
								first,
								secondText
							);
					
						});
					
						console.log(
							"Selections swapped"
						);
					
						return;
					}
				}
				
			);

			if (editor) {
				panel.webview.postMessage({
					type: "codeUpdate",
					code: editor.document.getText()
				});
			}

			if(editor){

				updateCurrentScope(
					panel,
					editor
				);
			
			}

			// Listen for future edits
			const changeListener =
				vscode.workspace.onDidChangeTextDocument(event => {

					if(
						editor &&
						event.document.uri.toString() ===
						editor.document.uri.toString()
					){
						panel.webview.postMessage({
							type: "codeUpdate",
							code: event.document.getText()
						});

						updateCurrentScope(
							panel,
							editor
						);
					}

				});

				const selectionListener =
					vscode.window.onDidChangeTextEditorSelection(event => {

						if(
							editor &&
							event.textEditor.document.uri.toString() ===
							editor.document.uri.toString()
						){

							updateCurrentScope(
								panel,
								event.textEditor
							);

						}

					});

			// Clean up when panel closes
			panel.onDidDispose(() => {
				changeListener.dispose();
				selectionListener.dispose();
			});
		}
	);

	context.subscriptions.push(disposable);
}

function updateCurrentScope(
	panel: vscode.WebviewPanel,
	editor: vscode.TextEditor
){

	const text =
		editor.document.getText();

	const cursorOffset =
		editor.document.offsetAt(
			editor.selection.active
		);

	//----------------------
	// Find opening brace
	//----------------------

	let depth = 0;
	let openBrace = -1;

	for(
		let i = cursorOffset;
		i >= 0;
		i--
	){

		if(text[i] === '}'){
			depth++;
		}

		else if(text[i] === '{'){

			if(depth === 0){
				openBrace = i;
				break;
			}

			depth--;
		}
	}

	if(openBrace === -1){

		panel.webview.postMessage({
			type: "scopeUpdate",
			header: "",
			scope: "No current scope"
		});

		return;
	}

	//-------------------------------
	// Find matching closing brace
	//-------------------------------

	depth = 0;

	let closeBrace = -1;

	for(
		let i = openBrace;
		i < text.length;
		i++
	){

		if(text[i] === '{'){
			depth++;
		}

		else if(text[i] === '}'){

			depth--;

			if(depth === 0){

				closeBrace = i;
				break;

			}
		}
	}

	if(closeBrace === -1){
		return;
	}

	//---------------------------
	// Find scope header
	//---------------------------

	let lineStart = openBrace;

	while(
		lineStart > 0 &&
		text[lineStart] !== '\n'
	){
		lineStart--;
	}

	if(text[lineStart] === '\n'){
		lineStart++;
	}

	const header =
		text.substring(
			lineStart,
			openBrace
		).trim();

	const scope =
		text.substring(
			openBrace,
			closeBrace + 1
		);

	panel.webview.postMessage({

		type: "scopeUpdate",

		header,

		scope

	});
}

function getWebviewContent(): string {

	return `
	<h1>QuandleCode</h1>

	<button id="testBtn">
    	Add Text
	</button>

	<button id="swapBtn">
		Swap Selections
	</button>

	<h3>Current Scope</h3>

	<b id="scopeHeader">
	No scope
	</b>

	<pre id="scope">
	Move the cursor inside a block...
	</pre>

	<hr>

	<h3>Current File</h3>

	<pre id="code">
	Open a file...
	</pre>

	<script>

		const vscode = acquireVsCodeApi();

		document
			.getElementById("testBtn")
			.addEventListener("click", () => {

				console.log("BUTTON CLICKED");

				vscode.postMessage({
					type: "insertText"
				});

			});

		document
			.getElementById("swapBtn")
			.addEventListener("click", () => {

				vscode.postMessage({
					type: "swapSelections"
				});

			});

		window.addEventListener(
			"message",
			event => {

				const msg = event.data;

				//------------
				// Whole file
				//------------

				if(msg.type === "codeUpdate"){

					document
						.getElementById("code")
						.textContent =
							msg.code;

				}

				//---------------
				// Current scope
				//----------------

				if(msg.type === "scopeUpdate"){

					document
						.getElementById("scopeHeader")
						.textContent =
							msg.header;

					document
						.getElementById("scope")
						.textContent =
							msg.scope;

				}

			}
		);
	</script>
	`;
}

// This method is called when your extension is deactivated
export function deactivate() {}

