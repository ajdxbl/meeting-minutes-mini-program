# 📚 Minio分片上传API文档

> **版本**: v1.0  
> **更新时间**: 2025-12-04  
> **适用场景**: 大文件（>100MB）分片上传

---

## 🎯 接口概览

| 接口 | 方法 | 路径 | 说明 |
|------|------|------|------|
| 初始化分片上传 | POST | `/business/meeting/initiateMultipartUpload` | 获取uploadId和所有分片URL |
| 完成分片上传 | POST | `/business/meeting/completeMultipartUpload` | 通知服务器合并分片 |
| 取消分片上传 | POST | `/business/meeting/abortMultipartUpload` | 取消上传并清理资源 |

---

## 📝 接口详细说明

### 1️⃣ 初始化分片上传

**功能说明**: 创建任务，生成对象路径，返回所有分片的预签名上传URL

#### 请求

```http
POST /business/meeting/initiateMultipartUpload
Content-Type: application/x-www-form-urlencoded
```

**参数说明**:

| 参数 | 类型 | 必填 | 默认值 | 说明 |
|------|------|------|--------|------|
| fileName | String | ✅ | - | 文件名（如：会议录音.mp4） |
| fileSize | Long | ✅ | - | 文件大小（字节） |
| partSize | Long | ❌ | 10485760 | 分片大小（字节，默认10MB） |

**请求示例**:

```javascript
const formData = new URLSearchParams();
formData.append('fileName', '会议录音.mp4');
formData.append('fileSize', 1258291200);  // 1.2GB
formData.append('partSize', 10485760);    // 10MB

fetch('/business/meeting/initiateMultipartUpload', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: formData
});
```

#### 响应

**成功响应** (200):

```json
{
  "code": 200,
  "msg": "初始化分片上传成功",
  "data": {
    "taskId": 123456,
    "uploadId": "abc123def456789",
    "objectKey": "meetings/2025/12/04/46f4bed957f04b8694a26829bfbb1774.mp4",
    "partSize": 10485760,
    "totalParts": 120,
    "expiresIn": 7200,
    "partUrls": [
      {
        "partNumber": 1,
        "uploadUrl": "https://minio.example.com/bucket/path?uploadId=xxx&partNumber=1&..."
      },
      {
        "partNumber": 2,
        "uploadUrl": "https://minio.example.com/bucket/path?uploadId=xxx&partNumber=2&..."
      }
      // ... 共120个URL
    ]
  }
}
```

**字段说明**:

| 字段 | 类型 | 说明 |
|------|------|------|
| taskId | Long | 任务ID，后续接口必需 |
| uploadId | String | Minio上传ID，后续接口必需 |
| objectKey | String | 对象在Minio中的路径，**必须保存**，后续接口必需 |
| partSize | Long | 分片大小（字节） |
| totalParts | Integer | 总分片数 |
| expiresIn | Integer | URL有效期（秒，默认7200=2小时） |
| partUrls | Array | 所有分片的预签名上传URL |
| partUrls[].partNumber | Integer | 分片编号（从1开始） |
| partUrls[].uploadUrl | String | 该分片的PUT上传URL |

**失败响应**:

```json
{
  "code": 500,
  "msg": "初始化分片上传失败: xxx",
  "data": null
}
```

---

### 2️⃣ 完成分片上传

**功能说明**: 通知服务器所有分片已上传完成，触发合并操作

#### 请求

```http
POST /business/meeting/completeMultipartUpload
Content-Type: application/x-www-form-urlencoded
```

**参数说明**:

| 参数 | 类型 | 必填 | 默认值 | 说明 |
|------|------|------|--------|------|
| taskId | Long | ✅ | - | 任务ID（初始化时返回） |
| uploadId | String | ✅ | - | 上传ID（初始化时返回） |
| objectKey | String | ✅ | - | 对象路径（初始化时返回） |
| parts | String | ✅ | - | 分片信息（格式：1:etag1,2:etag2） |
| languageType | String | ❌ | dialect | 语言类型（dialect/mandarin） |

**parts参数格式**:

```
格式: 分片号:ETag,分片号:ETag,...
示例: 1:d8e8fca2dc0f896fd7cb4cb0031ba249,2:5f363e0e58a95f06cbe9bbc662c5dfb6,3:abc123
```

⚠️ **重要提示**:
- ETag从PUT响应头获取，需要**去除双引号**
- 分片号从1开始
- 必须按顺序传递所有分片的ETag

**请求示例**:

```javascript
const formData = new URLSearchParams();
formData.append('taskId', 123456);
formData.append('uploadId', 'abc123def456');
formData.append('objectKey', 'meetings/2025/12/04/xxx.mp4');
formData.append('parts', '1:etag1,2:etag2,3:etag3');
formData.append('languageType', 'dialect');

fetch('/business/meeting/completeMultipartUpload', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: formData
});
```

#### 响应

**成功响应** (200):

```json
{
  "code": 200,
  "msg": "分片上传完成",
  "data": null
}
```

**失败响应**:

```json
{
  "code": 500,
  "msg": "完成分片上传失败: 任务不存在",
  "data": null
}
```

---

### 3️⃣ 取消分片上传

**功能说明**: 取消上传，清理Minio中的临时分片数据

#### 请求

```http
POST /business/meeting/abortMultipartUpload
Content-Type: application/x-www-form-urlencoded
```

**参数说明**:

| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| taskId | Long | ✅ | 任务ID（初始化时返回） |
| uploadId | String | ✅ | 上传ID（初始化时返回） |
| objectKey | String | ✅ | 对象路径（初始化时返回） |

**请求示例**:

```javascript
const formData = new URLSearchParams();
formData.append('taskId', 123456);
formData.append('uploadId', 'abc123def456');
formData.append('objectKey', 'meetings/2025/12/04/xxx.mp4');

fetch('/business/meeting/abortMultipartUpload', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: formData
});
```

#### 响应

**成功响应** (200):

```json
{
  "code": 200,
  "msg": "分片上传已取消",
  "data": null
}
```

---

## 💻 前端完整示例

### 方式1: 原生JavaScript工具类

```javascript
/**
 * Minio分片上传工具类
 */
class MinioMultipartUploader {
    constructor(config = {}) {
        this.baseURL = config.baseURL || '';
        this.partSize = config.partSize || 10 * 1024 * 1024; // 默认10MB
        this.onProgress = config.onProgress || (() => {});
        this.onError = config.onError || console.error;
    }

    /**
     * 上传文件
     * @param {File} file - 文件对象
     * @param {string} languageType - 语言类型（dialect/mandarin）
     */
    async uploadFile(file, languageType = 'dialect') {
        try {
            // 1. 初始化分片上传
            const initData = await this.initiateMultipartUpload(file);
            console.log('初始化成功:', initData);

            // 2. 上传所有分片
            const parts = await this.uploadAllParts(file, initData);
            console.log('所有分片上传完成:', parts);

            // 3. 完成分片上传
            await this.completeMultipartUpload(initData, parts, languageType);
            console.log('分片上传完成');

            return { success: true, taskId: initData.taskId };

        } catch (error) {
            console.error('上传失败:', error);
            this.onError(error);
            throw error;
        }
    }

    /**
     * 初始化分片上传
     */
    async initiateMultipartUpload(file) {
        const formData = new URLSearchParams();
        formData.append('fileName', file.name);
        formData.append('fileSize', file.size);
        formData.append('partSize', this.partSize);

        const response = await fetch(`${this.baseURL}/business/meeting/initiateMultipartUpload`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
            body: formData
        });

        const result = await response.json();
        if (result.code !== 200) {
            throw new Error(result.msg || '初始化失败');
        }

        return result.data;
    }

    /**
     * 上传所有分片
     */
    async uploadAllParts(file, initData) {
        const { partUrls, totalParts } = initData;
        const parts = [];
        let uploadedSize = 0;

        for (let i = 0; i < totalParts; i++) {
            const partNumber = i + 1;
            const start = i * this.partSize;
            const end = Math.min(start + this.partSize, file.size);
            const chunk = file.slice(start, end);

            // 上传单个分片
            const etag = await this.uploadPart(chunk, partUrls[i].uploadUrl, partNumber);
            parts.push(`${partNumber}:${etag}`);

            // 更新进度
            uploadedSize += chunk.size;
            const progress = Math.round((uploadedSize / file.size) * 100);
            this.onProgress(progress, partNumber, totalParts);
        }

        return parts;
    }

    /**
     * 上传单个分片
     */
    async uploadPart(chunk, uploadUrl, partNumber) {
        const response = await fetch(uploadUrl, {
            method: 'PUT',
            body: chunk,
            headers: { 'Content-Type': 'application/octet-stream' }
        });

        if (!response.ok) {
            throw new Error(`分片${partNumber}上传失败: ${response.statusText}`);
        }

        // 获取ETag并去除双引号
        const etag = response.headers.get('ETag').replace(/"/g, '');
        return etag;
    }

    /**
     * 完成分片上传
     */
    async completeMultipartUpload(initData, parts, languageType) {
        const formData = new URLSearchParams();
        formData.append('taskId', initData.taskId);
        formData.append('uploadId', initData.uploadId);
        formData.append('objectKey', initData.objectKey);
        formData.append('parts', parts.join(','));
        formData.append('languageType', languageType);

        const response = await fetch(`${this.baseURL}/business/meeting/completeMultipartUpload`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
            body: formData
        });

        const result = await response.json();
        if (result.code !== 200) {
            throw new Error(result.msg || '完成上传失败');
        }
    }

    /**
     * 取消分片上传
     */
    async abortMultipartUpload(initData) {
        const formData = new URLSearchParams();
        formData.append('taskId', initData.taskId);
        formData.append('uploadId', initData.uploadId);
        formData.append('objectKey', initData.objectKey);

        const response = await fetch(`${this.baseURL}/business/meeting/abortMultipartUpload`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
            body: formData
        });

        const result = await response.json();
        if (result.code !== 200) {
            throw new Error(result.msg || '取消上传失败');
        }
    }
}
```

### 使用示例

```javascript
// 1. 创建上传器实例
const uploader = new MinioMultipartUploader({
    baseURL: 'http://localhost:8080',
    partSize: 10 * 1024 * 1024, // 10MB
    onProgress: (progress, currentPart, totalParts) => {
        console.log(`上传进度: ${progress}% (${currentPart}/${totalParts})`);
        // 更新UI进度条
        document.getElementById('progress-bar').style.width = progress + '%';
        document.getElementById('progress-text').textContent = 
            `${progress}% (分片 ${currentPart}/${totalParts})`;
    },
    onError: (error) => {
        console.error('上传错误:', error);
        alert('上传失败: ' + error.message);
    }
});

// 2. 监听文件选择
document.getElementById('file-input').addEventListener('change', async (event) => {
    const file = event.target.files[0];
    if (!file) return;

    console.log('选择文件:', file.name, formatFileSize(file.size));

    try {
        const result = await uploader.uploadFile(file, 'dialect');
        console.log('上传成功! 任务ID:', result.taskId);
        alert('上传成功!');
    } catch (error) {
        console.error('上传失败:', error);
    }
});

// 工具函数：格式化文件大小
function formatFileSize(bytes) {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(2) + ' KB';
    if (bytes < 1024 * 1024 * 1024) return (bytes / 1024 / 1024).toFixed(2) + ' MB';
    return (bytes / 1024 / 1024 / 1024).toFixed(2) + ' GB';
}
```

---

### 方式2: Vue 3 + Composition API

```vue
<template>
  <div class="upload-container">
    <input 
      type="file" 
      @change="handleFileChange" 
      accept="audio/*,video/*"
    />
    
    <div v-if="uploading" class="progress-container">
      <div class="progress-bar">
        <div 
          class="progress-fill" 
          :style="{ width: progress + '%' }"
        ></div>
      </div>
      <p>{{ progress }}% (分片 {{ currentPart }}/{{ totalParts }})</p>
      <button @click="cancelUpload">取消上传</button>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue';
import axios from 'axios';

const uploading = ref(false);
const progress = ref(0);
const currentPart = ref(0);
const totalParts = ref(0);
let uploadData = null;

const handleFileChange = async (event) => {
  const file = event.target.files[0];
  if (!file) return;

  uploading.value = true;
  progress.value = 0;

  try {
    await uploadFile(file);
    alert('上传成功!');
  } catch (error) {
    console.error('上传失败:', error);
    alert('上传失败: ' + error.message);
  } finally {
    uploading.value = false;
  }
};

const uploadFile = async (file, languageType = 'dialect') => {
  const partSize = 10 * 1024 * 1024; // 10MB

  // 1. 初始化
  const initRes = await axios.post('/business/meeting/initiateMultipartUpload', null, {
    params: {
      fileName: file.name,
      fileSize: file.size,
      partSize: partSize
    }
  });

  uploadData = initRes.data.data;
  totalParts.value = uploadData.totalParts;

  // 2. 上传分片
  const parts = [];
  let uploadedSize = 0;

  for (let i = 0; i < uploadData.totalParts; i++) {
    const partNumber = i + 1;
    const start = i * partSize;
    const end = Math.min(start + partSize, file.size);
    const chunk = file.slice(start, end);

    const uploadRes = await axios.put(
      uploadData.partUrls[i].uploadUrl,
      chunk,
      { headers: { 'Content-Type': 'application/octet-stream' } }
    );

    const etag = uploadRes.headers.etag.replace(/"/g, '');
    parts.push(`${partNumber}:${etag}`);

    uploadedSize += chunk.size;
    currentPart.value = partNumber;
    progress.value = Math.round((uploadedSize / file.size) * 100);
  }

  // 3. 完成上传
  await axios.post('/business/meeting/completeMultipartUpload', null, {
    params: {
      taskId: uploadData.taskId,
      uploadId: uploadData.uploadId,
      objectKey: uploadData.objectKey,
      parts: parts.join(','),
      languageType: languageType
    }
  });
};

const cancelUpload = async () => {
  if (!uploadData) return;

  try {
    await axios.post('/business/meeting/abortMultipartUpload', null, {
      params: {
        taskId: uploadData.taskId,
        uploadId: uploadData.uploadId,
        objectKey: uploadData.objectKey
      }
    });
    alert('上传已取消');
  } catch (error) {
    console.error('取消失败:', error);
  } finally {
    uploading.value = false;
    uploadData = null;
  }
};
</script>

<style scoped>
.progress-bar {
  width: 100%;
  height: 20px;
  background-color: #f0f0f0;
  border-radius: 10px;
  overflow: hidden;
}

.progress-fill {
  height: 100%;
  background-color: #4CAF50;
  transition: width 0.3s ease;
}
</style>
```

---

## ⚠️ 重要注意事项

### 1. Minio CORS配置

**必须配置CORS暴露ETag头**，否则前端无法获取ETag：

```bash
# 使用mc命令配置
mc admin config set myminio api cors_allow_origin="*"
mc admin config set myminio api cors_expose_headers="ETag"
mc admin service restart myminio
```

### 2. URL有效期

- 预签名URL有效期：**2小时**
- 如果上传时间超过2小时，需要重新初始化
- 建议前端添加重试逻辑

### 3. 分片大小建议

| 文件大小 | 推荐分片大小 | 说明 |
|---------|------------|------|
| < 100MB | 5MB | 分片少，快速完成 |
| 100MB - 1GB | 10MB | 平衡性能和稳定性 |
| > 1GB | 20MB | 减少分片数量 |

### 4. 错误处理

**常见错误及处理**:

| 错误信息 | 原因 | 解决方案 |
|---------|------|---------|
| `ETag为null` | CORS配置未暴露ETag | 检查Minio CORS配置 |
| `403 Forbidden` | URL已过期 | 重新初始化上传 |
| `任务不存在` | taskId错误 | 检查参数传递 |
| `网络错误` | 网络不稳定 | 添加重试机制 |

---

## 🔄 完整上传流程图

```
前端                          后端                        Minio
 |                             |                            |
 |-- 1. initiateMultipartUpload -->|                        |
 |                             |-- 创建任务                  |
 |                             |-- 生成objectKey            |
 |                             |-- initiateMultipartUpload ->|
 |<-- 返回uploadId+partUrls ---|                            |
 |                             |                            |
 |-- 2. PUT分片1 ---------------------------------->|
 |<-- ETag1 ----------------------------------------|
 |-- 3. PUT分片2 ---------------------------------->|
 |<-- ETag2 ----------------------------------------|
 |    ... (并行上传所有分片) ...                    |
 |                             |                            |
 |-- 4. completeMultipartUpload ->|                         |
 |                             |-- 解析parts                |
 |                             |-- completeMultipartUpload ->|
 |                             |-- 创建sys_oss记录          |
 |                             |-- 更新任务状态              |
 |<-- 上传完成 ----------------|                            |
```

---

## 📊 HTML完整示例页面

```html
<!DOCTYPE html>
<html lang="zh-CN">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Minio分片上传示例</title>
    <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { font-family: Arial, sans-serif; background: #f5f5f5; padding: 20px; }
        .container { max-width: 600px; margin: 0 auto; background: white; padding: 30px; border-radius: 10px; box-shadow: 0 2px 10px rgba(0,0,0,0.1); }
        h2 { margin-bottom: 20px; color: #333; }
        .file-input { margin-bottom: 20px; }
        .progress-container { margin-top: 20px; }
        .progress-bar { width: 100%; height: 30px; background: #e0e0e0; border-radius: 15px; overflow: hidden; margin-bottom: 10px; }
        .progress-fill { height: 100%; background: linear-gradient(90deg, #4CAF50, #45a049); transition: width 0.3s ease; }
        .info { color: #666; font-size: 14px; margin-bottom: 10px; }
        button { padding: 10px 20px; background: #f44336; color: white; border: none; border-radius: 5px; cursor: pointer; }
        button:hover { background: #d32f2f; }
        .file-info { background: #f9f9f9; padding: 15px; border-radius: 5px; margin-bottom: 20px; }
    </style>
</head>
<body>
    <div class="container">
        <h2>🚀 Minio分片上传示例</h2>
        
        <div class="file-input">
            <input type="file" id="file-input" accept="audio/*,video/*">
        </div>
        
        <div id="file-info" class="file-info" style="display: none;">
            <div><strong>文件名:</strong> <span id="file-name"></span></div>
            <div><strong>文件大小:</strong> <span id="file-size"></span></div>
            <div><strong>分片数量:</strong> <span id="total-parts"></span></div>
        </div>
        
        <div id="progress-container" class="progress-container" style="display: none;">
            <div class="progress-bar">
                <div id="progress-fill" class="progress-fill" style="width: 0%"></div>
            </div>
            <div id="progress-text" class="info">准备上传...</div>
            <button id="cancel-btn">取消上传</button>
        </div>
    </div>

    <script>
        // 这里粘贴前面的MinioMultipartUploader类代码
        
        const uploader = new MinioMultipartUploader({
            baseURL: 'http://localhost:8080',
            onProgress: (progress, currentPart, totalParts) => {
                document.getElementById('progress-fill').style.width = progress + '%';
                document.getElementById('progress-text').textContent = 
                    `上传进度: ${progress}% (分片 ${currentPart}/${totalParts})`;
            }
        });

        document.getElementById('file-input').addEventListener('change', async (e) => {
            const file = e.target.files[0];
            if (!file) return;

            // 显示文件信息
            document.getElementById('file-info').style.display = 'block';
            document.getElementById('file-name').textContent = file.name;
            document.getElementById('file-size').textContent = formatFileSize(file.size);
            
            const totalParts = Math.ceil(file.size / (10 * 1024 * 1024));
            document.getElementById('total-parts').textContent = totalParts;
            
            // 显示进度条
            document.getElementById('progress-container').style.display = 'block';
            
            try {
                await uploader.uploadFile(file, 'dialect');
                alert('✅ 上传成功!');
                document.getElementById('progress-container').style.display = 'none';
            } catch (error) {
                alert('❌ 上传失败: ' + error.message);
            }
        });

        function formatFileSize(bytes) {
            if (bytes < 1024) return bytes + ' B';
            if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(2) + ' KB';
            if (bytes < 1024 * 1024 * 1024) return (bytes / 1024 / 1024).toFixed(2) + ' MB';
            return (bytes / 1024 / 1024 / 1024).toFixed(2) + ' GB';
        }
    </script>
</body>
</html>
```

---

## 🎯 性能优化建议

### 1. 并行上传（高级）

```javascript
async uploadAllParts(file, initData) {
    const { partUrls, totalParts } = initData;
    const concurrency = 3; // 同时上传3个分片
    const parts = new Array(totalParts);
    
    for (let i = 0; i < totalParts; i += concurrency) {
        const batch = [];
        for (let j = 0; j < concurrency && i + j < totalParts; j++) {
            const partNumber = i + j + 1;
            const start = (i + j) * this.partSize;
            const end = Math.min(start + this.partSize, file.size);
            const chunk = file.slice(start, end);
            
            batch.push(
                this.uploadPart(chunk, partUrls[i + j].uploadUrl, partNumber)
                    .then(etag => { parts[i + j] = `${partNumber}:${etag}`; })
            );
        }
        
        await Promise.all(batch);
    }
    
    return parts;
}
```

### 2. 断点续传（高级）

```javascript
// 使用localStorage保存上传进度
saveProgress(uploadData, parts) {
    localStorage.setItem('upload_progress', JSON.stringify({
        uploadData,
        uploadedParts: parts,
        timestamp: Date.now()
    }));
}

// 恢复上传
async resumeUpload(file) {
    const saved = JSON.parse(localStorage.getItem('upload_progress'));
    if (!saved) return this.uploadFile(file);
    
    // 检查是否过期（2小时）
    if (Date.now() - saved.timestamp > 7200000) {
        localStorage.removeItem('upload_progress');
        return this.uploadFile(file);
    }
    
    // 继续上传未完成的分片
    // ...
}
```

---

## 📞 技术支持

如有问题，请联系技术团队或查看：
- 项目文档：`/docs`
- 后端代码：`MeetingController.java`
- 服务实现：`XunfeiMeetingServiceImpl.java`

---

**版权所有 © 2025 智兴数联**
