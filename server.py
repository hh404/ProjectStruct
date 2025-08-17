#!/usr/bin/env python3
import http.server
import socketserver
import json
import os
from urllib.parse import urlparse
import time

class CustomHTTPRequestHandler(http.server.SimpleHTTPRequestHandler):
    def do_PUT(self):
        """处理PUT请求，用于保存JSON文件"""
        try:
            # 解析URL路径
            parsed_path = urlparse(self.path)
            file_path = parsed_path.path.lstrip('/')
            
            # 只允许写入data目录下的JSON文件
            if not (file_path.startswith('data/') and file_path.endswith('.json')):
                self.send_response(403)
                self.end_headers()
                self.wfile.write(b'Forbidden: Only JSON files in data/ directory are allowed')
                return
            
            # 确保目录存在
            os.makedirs(os.path.dirname(file_path), exist_ok=True)
            
            # 读取请求体
            content_length = int(self.headers.get('Content-Length', 0))
            post_data = self.rfile.read(content_length)
            
            # 验证JSON格式
            try:
                json_data = json.loads(post_data.decode('utf-8'))
            except json.JSONDecodeError as e:
                self.send_response(400)
                self.end_headers()
                self.wfile.write(f'Invalid JSON: {str(e)}'.encode())
                return
            
            # 写入文件
            with open(file_path, 'w', encoding='utf-8') as f:
                json.dump(json_data, f, ensure_ascii=False, indent=2)
            
            print(f"✅ 已保存文件: {file_path}")
            
            # 返回成功响应
            self.send_response(200)
            self.send_header('Content-Type', 'application/json')
            self.send_header('Access-Control-Allow-Origin', '*')
            self.send_header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS')
            self.send_header('Access-Control-Allow-Headers', 'Content-Type')
            self.end_headers()
            
            response = {'status': 'success', 'message': f'File {file_path} saved successfully'}
            self.wfile.write(json.dumps(response).encode())
            
        except Exception as e:
            print(f"❌ 保存文件失败: {str(e)}")
            self.send_response(500)
            self.end_headers()
            self.wfile.write(f'Server error: {str(e)}'.encode())
    
    def do_OPTIONS(self):
        """处理CORS预检请求"""
        self.send_response(200)
        self.send_header('Access-Control-Allow-Origin', '*')
        self.send_header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS')
        self.send_header('Access-Control-Allow-Headers', 'Content-Type')
        self.end_headers()
    
    def end_headers(self):
        """添加CORS头"""
        self.send_header('Access-Control-Allow-Origin', '*')
        super().end_headers()

if __name__ == "__main__":
    PORT = 8000
    
    print(f"🚀 启动支持JSON文件读写的HTTP服务器...")
    print(f"📡 地址: http://localhost:{PORT}")
    print(f"📁 目录: {os.getcwd()}")
    print(f"✅ 支持GET/PUT请求到data/目录下的JSON文件")
    print(f"🔄 按Ctrl+C停止服务器")
    print("-" * 50)
    
    with socketserver.TCPServer(("", PORT), CustomHTTPRequestHandler) as httpd:
        try:
            httpd.serve_forever()
        except KeyboardInterrupt:
            print(f"\n⏹️  服务器已停止") 