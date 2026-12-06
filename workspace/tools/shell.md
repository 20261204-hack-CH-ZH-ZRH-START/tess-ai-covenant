# Tool Policy: shell

Arbitrary shell execution (`shell.exec_arbitrary`) is **DENIED** inside the runtime OpenClaw gateway (`permissions/deny.yaml`). Build and verification scripts run strictly via explicit Node 22 entrypoints.
