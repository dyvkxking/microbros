#!/bin/bash
LOAD_TEST_URL=http://localhost:3000 LOAD_TEST_CONCURRENT=10 LOAD_TEST_DURATION=30000 npx ts-node scripts/load-test.ts