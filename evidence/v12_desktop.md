# Fourth Core desktop evidence review

Use this local research demo to check one **public English claim** against one **supplied abstract**. Never enter patient information. The application evaluates the text supplied by the reviewer. It performs no literature search and provides no clinical advice.

## Start

Use Python with Tkinter and the files listed in [the local verifier setup](v12_claim.md). Run from the project root.

```powershell
python -B scripts/v12_desktop.py
```

The window uses the same Python environment as the command. An optional check uses a simulated response and starts neither the window nor the model.

```powershell
python -B scripts/v12_desktop.py --selftest
```

## Demonstrate a review

1. Select **Load example** and then **Check evidence**. The fictional example describes twelve red lamps. The three bars show model scores for support, contradiction and insufficient evidence.
2. Compare the claim with the entire abstract. The two explanations show the largest signed contributions to the missing-evidence and conditional-support decisions. A positive value raises that decision's log odds. A warning appears if the reader shortened any view. See the [model design](v12_nli.md) for the combination rule.
3. If you accept the draft, check **I checked the claim against the full abstract** and select **Confirm review**. The reviewed result stays on screen. To discard it, choose **Reset**. Changing either text, starting another check or closing the window also clears the review. Confirmation is a local acknowledgment and does not prove independent validation.
4. To demonstrate a change in evidence, reload the example, keep the abstract fixed and replace the claim with “The lamps were blue.” Then try “The lamps lasted two years.” Compare the outputs with what the passage actually establishes.

## Privacy and execution

The desktop code sends text to the local verifier through standard input. Only the interpreter, script path and options appear in the process command. No server, uploads, result files or approval history are needed. The operating system can retain copied text in its clipboard.

Only one inference can run at a time. The window waits for the CPU process in a background thread, stops checking for results when idle and limits each run to two minutes. Closing the window stops a running verification. If no decision appears, check the local model files and run the [command-line example](v12_claim.md) in the same environment. Each input must fit the verifier's 32 KiB JSON limit, with up to 400 characters for the claim and 20,000 for the abstract.
