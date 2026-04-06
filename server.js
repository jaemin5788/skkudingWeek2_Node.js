const http = require("http");
const fs = require("fs");
const path = require("path");
const { exec } = require('child_process');

const server = http.createServer((req, res) => {
    if (req.method === 'POST' && req.url === '/code') {
        let body = "";
            
        req.on("data", (chunk) => {
            body += chunk;
        });

        req.on("end", () => {
            let code;

            try{
                const parsed = JSON.parse(body);
                code = parsed.code;
            } catch (err) {
                res.writeHead(400, {"Content-Type": "application/json"});
                res.end(JSON.stringify({error:"잘못된 JSON 형식"}));
                return;
            }

            if (!code) {
                res.writeHead(400, {"Content-Type": "application/json"});
                res.end(JSON.stringify({error:"No code provided"}));
                return;
            }

            const filePath = path.join(__dirname,"temp.py");

            try {
                fs.writeFileSync(filePath, code, "utf-8");
            } catch (err) {
                res.writeHead(500, {"Content-Type": "application/json"});
                res.end(JSON.stringify({error: "파일 저장 실패"}));
                return;
            }

            exec(`python "${filePath}"`, (error, stdout, stderr) => {
                res.writeHead(200, {"Content-Type": "application/json"});
                res.end(
                    JSON.stringify({
                        stdout,
                        stderr,
                        error: error ? error.message : null,
                    })
                );
            });
        });

        return;
    }
    res.writeHead(404, {"Content-Type": "text/plain; charset=utf-8"})
    res.end("Not Found");
});


server.listen(3000, () => {
    console.log('Server listening on port 3000');
});
