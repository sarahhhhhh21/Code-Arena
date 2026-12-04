#!/bin/sh

g++ Main.cpp -o main

if [ $? -ne 0 ]; then
    exit 1
fi

./main < input.txt