#!/bin/bash
echo "Stopping 3D Hand Particle System..."
PID=$(lsof -t -i :5173)
if [ -z "$PID" ]; then
    echo "No process found running on port 5173."
else
    kill -9 $PID
    echo "Process $PID stopped."
fi





