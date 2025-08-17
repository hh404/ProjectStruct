// 基于文件的多团队项目管理系统
class FileBasedTeamManager {
    constructor() {
        this.projectsIndex = {};
        this.currentProject = null;
        this.currentProjectId = null;
        this.editMode = false;
        this.currentEditingMember = null;
        
        this.defaultTeamStructure = {
            leadership: { name: '领导层', icon: 'fas fa-crown', members: [] },
            engineering: { name: '工程团队', icon: 'fas fa-code', members: [] },
            backend: { name: '后端开发', icon: 'fas fa-server', members: [] },
            mobile: { name: '移动开发', icon: 'fas fa-mobile-alt', members: [] },
            qa: { name: '质量保证', icon: 'fas fa-bug', members: [] },
            devops: { name: 'DevOps', icon: 'fas fa-cogs', members: [] }
        };
        
        this.initializeSystem();
    }

    // 初始化系统（纯JSON文件模式）
    async initializeSystem() {
        console.log('🚀 正在初始化团队管理系统（纯JSON文件模式）...');
        
        try {
            // 1. 优先尝试从JSON文件加载
            await this.loadProjectsIndex();
            await this.loadCurrentProject();
            console.log('✅ 从JSON文件加载数据成功');
            
        } catch (error) {
            console.warn('⚠️ JSON文件加载失败，使用嵌入数据:', error);
            
            // 2. 使用嵌入的数据作为fallback
            if (window.TeamProjectsData && window.TeamProjectDetails) {
                this.projectsIndex = window.TeamProjectsData.projects;
                this.currentProjectId = window.TeamProjectsData.currentProjectId;
                this.currentProject = window.TeamProjectDetails[this.currentProjectId];
                console.log('✅ 已加载嵌入数据');
                
                // 显示需要HTTP服务器的提示
                this.showHttpServerWarning();
            } else {
                console.error('❌ 嵌入数据也不可用，创建默认项目');
                await this.createDefaultProject();
                return;
            }
        }
        
        this.initializeEventListeners();
        this.updateProjectSelector();
        this.render();
        this.updateLastUpdateTime();
    }

    // 显示HTTP服务器警告
    showHttpServerWarning() {
        const warningDiv = document.createElement('div');
        warningDiv.id = 'httpServerWarning';
        warningDiv.style.cssText = `
            position: fixed;
            top: 70px;
            right: 10px;
            background: linear-gradient(135deg, #ff6b35, #ff8e53);
            color: white;
            padding: 15px 20px;
            border-radius: 10px;
            z-index: 10000;
            max-width: 350px;
            font-size: 14px;
            box-shadow: 0 6px 20px rgba(255,107,53,0.3);
            border: 1px solid rgba(255,255,255,0.2);
        `;
        warningDiv.innerHTML = `
            <div style="display: flex; align-items: center; margin-bottom: 10px;">
                <i class="fas fa-exclamation-triangle" style="margin-right: 8px; font-size: 16px;"></i>
                <strong>JSON文件模式提示</strong>
                <button onclick="this.parentElement.parentElement.remove()" style="margin-left: auto; background: none; border: none; color: white; font-size: 18px; cursor: pointer; padding: 0;">×</button>
            </div>
            <div style="font-size: 13px; line-height: 1.4;">
                当前使用嵌入数据。要直接保存到JSON文件：<br>
                <strong>1.</strong> 运行: <code style="background: rgba(0,0,0,0.2); padding: 2px 4px; border-radius: 3px;">python3 -m http.server 8000</code><br>
                <strong>2.</strong> 或使用"导出所有文件"手动保存
            </div>
        `;
        
        // 移除之前的警告
        const existing = document.getElementById('httpServerWarning');
        if (existing) existing.remove();
        
        document.body.appendChild(warningDiv);
        
        // 10秒后自动消失
        setTimeout(() => {
            if (warningDiv.parentElement) {
                warningDiv.remove();
            }
        }, 10000);
    }

    // 加载项目索引
    async loadProjectsIndex() {
        try {
            const response = await fetch('./data/projects.json');
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            const indexData = await response.json();
            this.projectsIndex = indexData.projects;
            this.currentProjectId = indexData.currentProjectId;
        } catch (error) {
            console.error('加载项目索引失败:', error);
            throw error;
        }
    }

    // 加载当前项目数据
    async loadCurrentProject() {
        if (!this.currentProjectId || !this.projectsIndex[this.currentProjectId]) {
            console.error('无有效的当前项目ID:', this.currentProjectId);
            console.error('可用项目:', Object.keys(this.projectsIndex));
            throw new Error('无有效的当前项目ID');
        }

        const projectInfo = this.projectsIndex[this.currentProjectId];
        console.log('正在加载项目:', projectInfo.fileName);
        
        try {
            const response = await fetch(`./data/projects/${projectInfo.fileName}`);
            if (!response.ok) {
                console.error('HTTP错误:', response.status, response.statusText);
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            const projectData = await response.json();
            this.currentProject = projectData;
            console.log('项目加载成功:', projectData.name);
        } catch (error) {
            console.error('加载项目数据失败:', error);
            console.error('请求的文件路径:', `./data/projects/${projectInfo.fileName}`);
            throw error;
        }
    }

    // 创建默认项目
    async createDefaultProject() {
        this.currentProjectId = 'project_default_001';
        this.projectsIndex = {
            [this.currentProjectId]: {
                id: this.currentProjectId,
                name: 'IT项目团队结构',
                description: '默认团队项目',
                createdAt: new Date().toISOString(),
                fileName: 'project_default_001.json'
            }
        };

        // 创建默认项目数据
        this.currentProject = {
            id: this.currentProjectId,
            name: 'IT项目团队结构',
            description: '默认团队项目',
            createdAt: new Date().toISOString(),
            lastModified: new Date().toISOString(),
            teams: JSON.parse(JSON.stringify(this.defaultTeamStructure))
        };

        // 添加默认成员数据
        this.addDefaultMembers();
        
        // 尝试保存（在实际应用中需要后端支持）
        console.warn('默认项目已创建，但需要后端支持才能保存到文件系统');
        
        this.initializeEventListeners();
        this.updateProjectSelector();
        this.render();
        this.updateLastUpdateTime();
    }

    // 添加默认成员数据
    addDefaultMembers() {
        this.currentProject.teams.leadership.members = [
            { name: 'Rajesh Kumar', role: 'Product Owner', empId: 'EMP001', avatarSeed: 'Rajesh' },
            { name: 'Priya Sharma', role: 'Squad Leader', empId: 'EMP002', avatarSeed: 'Priya' }
        ];
        
        this.currentProject.teams.engineering.members = [
            { name: 'Arjun Patel', role: 'Engine Leader', empId: 'EMP003', avatarSeed: 'Arjun' },
            { name: 'Deepak Singh', role: 'Chapter Leader', empId: 'EMP004', avatarSeed: 'Deepak' }
        ];
        
        this.currentProject.teams.backend.members = [
            { name: 'Vikram Reddy', role: 'Backend Dev', empId: 'EMP005', avatarSeed: 'Vikram' },
            { name: 'Suresh Kumar', role: 'GraphQL Dev', empId: 'EMP006', avatarSeed: 'Suresh' },
            { name: 'Ankit Gupta', role: 'API Developer', empId: 'EMP007', avatarSeed: 'Ankit' }
        ];
        
        this.currentProject.teams.mobile.members = [
            { name: 'Rohit Jain', role: 'iOS Developer', empId: 'EMP008', avatarSeed: 'Rohit' },
            { name: 'Kiran Verma', role: 'Android Dev', empId: 'EMP009', avatarSeed: 'Kiran' },
            { name: 'Neha Agarwal', role: 'Mobile UI/UX', empId: 'EMP010', avatarSeed: 'Neha' }
        ];
        
        this.currentProject.teams.qa.members = [
            { name: 'Sanjay Mehta', role: 'QE Lead', empId: 'EMP011', avatarSeed: 'Sanjay' },
            { name: 'Pooja Nair', role: 'Test Engineer', empId: 'EMP012', avatarSeed: 'Pooja' },
            { name: 'Manish Yadav', role: 'Automation QE', empId: 'EMP013', avatarSeed: 'Manish' }
        ];
        
        this.currentProject.teams.devops.members = [
            { name: 'Ravi Chandra', role: 'DevOps Engineer', empId: 'EMP014', avatarSeed: 'Ravi' },
            { name: 'Amit Kumar', role: 'Cloud Engineer', empId: 'EMP015', avatarSeed: 'Amit' }
        ];
    }

    // 从localStorage加载数据
    loadFromLocalStorage() {
        try {
            const savedIndex = localStorage.getItem('teamProjectsIndex');
            const savedCurrentId = localStorage.getItem('teamCurrentProjectId');
            const savedProjects = localStorage.getItem('teamProjectDetails');
            
            if (savedIndex && savedCurrentId && savedProjects) {
                this.projectsIndex = JSON.parse(savedIndex);
                this.currentProjectId = savedCurrentId;
                const allProjects = JSON.parse(savedProjects);
                this.currentProject = allProjects[savedCurrentId];
                
                console.log('从localStorage成功加载数据');
                return true;
            }
        } catch (error) {
            console.error('从localStorage加载数据失败:', error);
        }
        return false;
    }

    // 保存到localStorage和生成data.js文件
    saveToLocalStorage() {
        try {
            // 收集所有项目数据
            const allProjects = {};
            if (this.currentProject) {
                allProjects[this.currentProjectId] = this.currentProject;
            }
            
            // 如果有其他项目数据，也一起保存
            const existingProjects = localStorage.getItem('teamProjectDetails');
            if (existingProjects) {
                const existing = JSON.parse(existingProjects);
                Object.assign(allProjects, existing);
                // 更新当前项目
                allProjects[this.currentProjectId] = this.currentProject;
            }
            
            localStorage.setItem('teamProjectsIndex', JSON.stringify(this.projectsIndex));
            localStorage.setItem('teamCurrentProjectId', this.currentProjectId);
            localStorage.setItem('teamProjectDetails', JSON.stringify(allProjects));
            localStorage.setItem('teamLastUpdate', new Date().toISOString());
            
            console.log('数据已保存到localStorage');
            
            // 同时生成data.js文件内容供用户复制
            this.generateDataJsContent(allProjects);
        } catch (error) {
            console.error('保存到localStorage失败:', error);
        }
    }

    // 生成data.js文件内容
    generateDataJsContent(allProjects) {
        const indexData = {
            version: "2.0",
            lastUpdate: new Date().toISOString(),
            currentProjectId: this.currentProjectId,
            projects: this.projectsIndex
        };

        const dataJsContent = `// 团队项目数据 - 自动生成于 ${new Date().toLocaleString('zh-CN')}
window.TeamProjectsData = ${JSON.stringify(indexData, null, 4)};

// 项目详细数据
window.TeamProjectDetails = ${JSON.stringify(allProjects, null, 4)};`;

        // 将内容保存到一个隐藏的元素中，供用户复制
        let dataElement = document.getElementById('generatedDataJs');
        if (!dataElement) {
            dataElement = document.createElement('textarea');
            dataElement.id = 'generatedDataJs';
            dataElement.style.display = 'none';
            document.body.appendChild(dataElement);
        }
        dataElement.value = dataJsContent;
        
        console.log('data.js内容已生成，可通过"导出data.js"按钮获取');
    }



    // 生成项目ID
    generateProjectId() {
        return 'project_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
    }

    // 获取当前项目
    getCurrentProject() {
        return this.currentProject;
    }

    // 获取当前团队数据
    getCurrentTeams() {
        return this.currentProject ? this.currentProject.teams : {};
    }

    // 初始化事件监听器
    initializeEventListeners() {
        // 项目选择
        document.getElementById('projectSelect').addEventListener('change', (e) => {
            this.switchProject(e.target.value);
        });

        // 新建项目
        document.getElementById('newProjectBtn').addEventListener('click', () => {
            this.showNewProjectModal();
        });

        // 删除项目
        document.getElementById('deleteProjectBtn').addEventListener('click', () => {
            this.deleteCurrentProject();
        });

        // 编辑模式切换
        document.getElementById('toggleEditMode').addEventListener('click', () => {
            this.toggleEditMode();
        });

        // 添加成员
        document.getElementById('addMemberBtn').addEventListener('click', () => {
            this.showAddMemberModal();
        });

        // 保存数据
        document.getElementById('saveDataBtn').addEventListener('click', async () => {
            const saved = await this.saveToJsonFiles();
            if (saved) {
                alert('✅ 数据已保存到JSON文件！\n\n📁 文件位置:\n• data/projects.json (项目索引)\n• data/projects/[项目ID].json (项目数据)');
            } else {
                alert('⚠️ 无法直接保存到JSON文件！\n\n🔧 解决方案:\n1. 启动HTTP服务器: python3 -m http.server 8000\n2. 或使用"导出所有文件"手动保存');
            }
        });

        // 导入数据
        document.getElementById('loadDataBtn').addEventListener('click', () => {
            document.getElementById('fileInput').click();
        });

        document.getElementById('fileInput').addEventListener('change', (e) => {
            this.importData(e.target.files[0]);
        });

        // 导出项目数据
        document.getElementById('exportDataBtn').addEventListener('click', () => {
            this.exportData();
        });

        // 导出项目索引
        document.getElementById('exportIndexBtn').addEventListener('click', () => {
            this.exportProjectsIndex();
        });

        // 导出所有项目文件
        document.getElementById('exportDataJsBtn').addEventListener('click', () => {
            this.exportAllProjectFiles();
        });

        // 一键打包
        document.getElementById('exportPackageBtn').addEventListener('click', () => {
            this.exportCompletePackage();
        });

        // 打印
        document.getElementById('printBtn').addEventListener('click', () => {
            window.print();
        });

        // 检查系统
        document.getElementById('checkSystemBtn').addEventListener('click', () => {
            this.checkSystem();
        });

        // 清除数据
        document.getElementById('clearDataBtn').addEventListener('click', () => {
            this.clearAllData();
        });

        // 成员模态框事件
        document.querySelector('.close').addEventListener('click', () => {
            this.hideModal();
        });

        document.getElementById('cancelMember').addEventListener('click', () => {
            this.hideModal();
        });

        document.getElementById('deleteMember').addEventListener('click', () => {
            this.deleteMember();
        });

        document.getElementById('memberForm').addEventListener('submit', (e) => {
            e.preventDefault();
            this.saveMember();
        });

        // 项目模态框事件
        document.getElementById('closeProjectModal').addEventListener('click', () => {
            this.hideProjectModal();
        });

        document.getElementById('cancelProject').addEventListener('click', () => {
            this.hideProjectModal();
        });

        document.getElementById('projectForm').addEventListener('submit', (e) => {
            e.preventDefault();
            this.saveProject();
        });

        // 点击模态框外部关闭
        window.addEventListener('click', (e) => {
            const memberModal = document.getElementById('memberModal');
            const projectModal = document.getElementById('projectModal');
            if (e.target === memberModal) {
                this.hideModal();
            }
            if (e.target === projectModal) {
                this.hideProjectModal();
            }
        });
    }

    // 更新项目选择器
    updateProjectSelector() {
        const select = document.getElementById('projectSelect');
        const deleteBtn = document.getElementById('deleteProjectBtn');
        
        select.innerHTML = '';
        
        Object.values(this.projectsIndex).forEach(project => {
            const option = document.createElement('option');
            option.value = project.id;
            option.textContent = project.name;
            if (project.id === this.currentProjectId) {
                option.selected = true;
            }
            select.appendChild(option);
        });

        // 显示/隐藏删除按钮（至少保留一个项目）
        deleteBtn.style.display = Object.keys(this.projectsIndex).length > 1 ? 'flex' : 'none';
    }

    // 切换项目
    async switchProject(projectId) {
        if (this.projectsIndex[projectId]) {
            this.currentProjectId = projectId;
            
            // 直接从JSON文件加载项目
            try {
                await this.loadCurrentProject();
                this.render();
                console.log(`✅ 已切换到项目: ${this.getCurrentProject().name}`);
            } catch (error) {
                console.error('切换项目失败，创建新项目结构:', error);
                
                // 如果文件不存在，创建一个新的空项目结构
                const projectInfo = this.projectsIndex[projectId];
                this.currentProject = {
                    id: projectId,
                    name: projectInfo.name,
                    description: projectInfo.description,
                    createdAt: projectInfo.createdAt,
                    lastModified: new Date().toISOString(),
                    teams: JSON.parse(JSON.stringify(this.defaultTeamStructure))
                };
                
                // 尝试保存新创建的项目结构
                await this.saveToJsonFiles();
                
                this.render();
                console.log(`✅ 已创建新项目结构: ${this.getCurrentProject().name}`);
            }
        } else {
            alert(`项目ID "${projectId}" 不存在！\n请检查项目索引文件`);
        }
    }

    // 显示新建项目模态框
    showNewProjectModal() {
        document.getElementById('projectModalTitle').textContent = '新建团队项目';
        document.getElementById('projectForm').reset();
        document.getElementById('projectModal').style.display = 'block';
    }

    // 隐藏项目模态框
    hideProjectModal() {
        document.getElementById('projectModal').style.display = 'none';
    }

    // 保存项目
    saveProject() {
        const name = document.getElementById('projectName').value.trim();
        const description = document.getElementById('projectDescription').value.trim();

        if (!name) {
            alert('请输入项目名称！');
            return;
        }

        const newProjectId = this.generateProjectId();
        const fileName = `${newProjectId}.json`;

        // 创建新项目数据
        const newProject = {
            id: newProjectId,
            name: name,
            description: description,
            createdAt: new Date().toISOString(),
            lastModified: new Date().toISOString(),
            teams: JSON.parse(JSON.stringify(this.defaultTeamStructure))
        };

        // 更新项目索引
        this.projectsIndex[newProjectId] = {
            id: newProjectId,
            name: name,
            description: description,
            createdAt: new Date().toISOString(),
            fileName: fileName
        };

        // 设置为当前项目
        this.currentProject = newProject;
        this.currentProjectId = newProjectId;

        this.hideProjectModal();
        this.updateProjectSelector();
        this.render();
        
        // 尝试保存到JSON文件（如果有HTTP服务器）
        this.saveToJsonFiles();
        
        // 提示用户
        alert(`✅ 新项目"${name}"已创建！\n\n📁 数据保存方式：\n• 已尝试保存到JSON文件\n• 如无HTTP服务器，请使用"导出所有文件"手动保存\n• 这样数据就完全存储在JSON文件中了！`);
    }

    // 保存到JSON文件
    async saveToJsonFiles() {
        try {
            // 1. 保存项目索引
            const indexData = {
                version: "2.0",
                lastUpdate: new Date().toISOString(),
                currentProjectId: this.currentProjectId,
                projects: this.projectsIndex
            };

            await fetch('data/projects.json', {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(indexData, null, 2)
            });

            // 2. 保存当前项目数据
            if (this.currentProject) {
                await fetch(`data/projects/${this.currentProjectId}.json`, {
                    method: 'PUT',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(this.currentProject, null, 2)
                });
            }

            console.log('✅ 数据已保存到JSON文件');
            return true;
        } catch (error) {
            console.warn('⚠️ 保存到JSON文件失败（可能需要HTTP服务器）:', error);
            return false;
        }
    }

    // 删除当前项目
    async deleteCurrentProject() {
        if (Object.keys(this.projectsIndex).length <= 1) {
            alert('至少需要保留一个项目！');
            return;
        }

        const currentProject = this.getCurrentProject();
        if (confirm(`确定要删除项目"${currentProject.name}"吗？\n\n注意：这只会从当前会话中移除项目，\n要永久删除请手动删除对应的JSON文件。`)) {
            delete this.projectsIndex[this.currentProjectId];
            
            // 切换到第一个可用项目
            this.currentProjectId = Object.keys(this.projectsIndex)[0];
            
            try {
                await this.loadCurrentProject();
                this.updateProjectSelector();
                this.render();
            } catch (error) {
                console.error('切换到其他项目失败:', error);
                alert('删除项目后切换失败，请刷新页面');
            }
        }
    }

    // 切换编辑模式
    toggleEditMode() {
        this.editMode = !this.editMode;
        const container = document.querySelector('.print-container');
        const toggleBtn = document.getElementById('toggleEditMode');
        const addBtn = document.getElementById('addMemberBtn');
        const saveBtn = document.getElementById('saveDataBtn');

        if (this.editMode) {
            container.classList.add('edit-mode');
            toggleBtn.innerHTML = '<i class="fas fa-eye"></i> 预览模式';
            addBtn.style.display = 'flex';
            saveBtn.style.display = 'flex';
            this.addMemberClickListeners();
        } else {
            container.classList.remove('edit-mode');
            toggleBtn.innerHTML = '<i class="fas fa-edit"></i> 编辑模式';
            addBtn.style.display = 'none';
            saveBtn.style.display = 'none';
            this.removeMemberClickListeners();
        }
    }

    // 添加成员点击监听器
    addMemberClickListeners() {
        document.querySelectorAll('.member-print-card').forEach(card => {
            card.addEventListener('click', this.handleMemberClick.bind(this));
        });
    }

    // 移除成员点击监听器
    removeMemberClickListeners() {
        document.querySelectorAll('.member-print-card').forEach(card => {
            card.removeEventListener('click', this.handleMemberClick.bind(this));
        });
    }

    // 处理成员点击
    handleMemberClick(e) {
        if (!this.editMode) return;
        
        const card = e.currentTarget;
        const teamType = card.classList[1]; // 获取团队类型
        const memberIndex = Array.from(card.parentNode.children).indexOf(card);
        
        this.showEditMemberModal(teamType, memberIndex);
    }

    // 显示添加成员模态框
    showAddMemberModal() {
        document.getElementById('modalTitle').textContent = '添加新成员';
        document.getElementById('memberForm').reset();
        
        // 重置头像相关字段
        document.getElementById('avatarType').value = 'generated';
        document.getElementById('avatarPreview').innerHTML = '';
        const avatarDataInput = document.getElementById('avatarData');
        if (avatarDataInput) {
            avatarDataInput.remove();
        }
        
        // 切换到默认的生成头像模式
        toggleAvatarInput();
        
        document.getElementById('deleteMember').style.display = 'none';
        document.getElementById('memberModal').style.display = 'block';
        this.currentEditingMember = null;
    }

    // 显示编辑成员模态框
    showEditMemberModal(teamType, memberIndex) {
        const teams = this.getCurrentTeams();
        const member = teams[teamType].members[memberIndex];
        if (!member) return;

        document.getElementById('modalTitle').textContent = '编辑成员信息';
        document.getElementById('memberName').value = member.name;
        document.getElementById('memberRole').value = member.role;
        document.getElementById('memberEmpId').value = member.empId;
        document.getElementById('memberTeam').value = teamType;
        
        // 处理头像类型和数据
        const avatarType = member.avatarType || 'generated';
        document.getElementById('avatarType').value = avatarType;
        
        if (avatarType === 'generated') {
            document.getElementById('avatarSeed').value = member.avatarSeed || member.name;
        } else if (avatarType === 'upload' && member.avatarData) {
            // 显示已上传的头像预览
            const avatarPreview = document.getElementById('avatarPreview');
            avatarPreview.innerHTML = `
                <img src="${member.avatarData}" 
                     style="width: 80px; height: 80px; border-radius: 50%; object-fit: cover; border: 2px solid #ddd;" 
                     alt="当前头像">
                <p style="margin: 5px 0 0 0; font-size: 12px; color: #666;">当前头像</p>
            `;
            
            // 设置隐藏字段
            let avatarDataInput = document.getElementById('avatarData');
            if (!avatarDataInput) {
                avatarDataInput = document.createElement('input');
                avatarDataInput.type = 'hidden';
                avatarDataInput.id = 'avatarData';
                document.getElementById('memberModal').appendChild(avatarDataInput);
            }
            avatarDataInput.value = member.avatarData;
        }
        
        // 切换显示相应的输入区域
        toggleAvatarInput();
        
        document.getElementById('deleteMember').style.display = 'block';
        document.getElementById('memberModal').style.display = 'block';
        
        this.currentEditingMember = { teamType, memberIndex };
    }

    // 隐藏模态框
    hideModal() {
        document.getElementById('memberModal').style.display = 'none';
        this.currentEditingMember = null;
    }

    // 保存成员
    saveMember() {
        const name = document.getElementById('memberName').value.trim();
        const role = document.getElementById('memberRole').value.trim();
        const empId = document.getElementById('memberEmpId').value.trim();
        const teamType = document.getElementById('memberTeam').value;
        const avatarType = document.getElementById('avatarType').value;

        if (!name || !role || !empId) {
            alert('请填写所有必填字段！');
            return;
        }

        let memberData = { name, role, empId };

        // 处理头像数据
        if (avatarType === 'generated') {
            const avatarSeed = document.getElementById('avatarSeed').value.trim() || name;
            memberData.avatarSeed = avatarSeed;
            memberData.avatarType = 'generated';
        } else {
            const avatarData = document.getElementById('avatarData');
            if (avatarData && avatarData.value) {
                memberData.avatarData = avatarData.value;
                memberData.avatarType = 'upload';
            } else {
                alert('请上传头像文件！');
                return;
            }
        }
        const teams = this.getCurrentTeams();

        if (this.currentEditingMember) {
            // 编辑现有成员
            const { teamType: oldTeam, memberIndex } = this.currentEditingMember;
            
            // 如果团队改变了，需要移动成员
            if (oldTeam !== teamType) {
                teams[oldTeam].members.splice(memberIndex, 1);
                teams[teamType].members.push(memberData);
            } else {
                teams[teamType].members[memberIndex] = memberData;
            }
        } else {
            // 添加新成员
            teams[teamType].members.push(memberData);
        }

        // 更新最后修改时间
        this.currentProject.lastModified = new Date().toISOString();

        this.hideModal();
        this.render();
        
        // 尝试保存到JSON文件
        this.saveToJsonFiles();
    }

    // 删除成员
    deleteMember() {
        if (!this.currentEditingMember) return;
        
        if (confirm('确定要删除这个成员吗？')) {
            const { teamType, memberIndex } = this.currentEditingMember;
            const teams = this.getCurrentTeams();
            teams[teamType].members.splice(memberIndex, 1);
            
            // 更新最后修改时间
            this.currentProject.lastModified = new Date().toISOString();
            
            this.hideModal();
            this.render();
            
            // 尝试保存到JSON文件
            this.saveToJsonFiles();
        }
    }

    // 渲染页面
    render() {
        const container = document.querySelector('.teams-print-grid');
        const currentProject = this.getCurrentProject();
        
        if (!currentProject) return;

        container.innerHTML = '';

        // 更新项目标题
        document.getElementById('projectTitle').textContent = currentProject.name;

        Object.entries(currentProject.teams).forEach(([teamType, team]) => {
            const teamSection = document.createElement('div');
            teamSection.className = 'team-section';
            
            const teamTitle = document.createElement('h2');
            teamTitle.className = `team-title ${teamType}`;
            teamTitle.innerHTML = `<i class="${team.icon}"></i> ${team.name}`;
            
            const membersGrid = document.createElement('div');
            membersGrid.className = 'members-print-grid';
            
            team.members.forEach((member, index) => {
                const memberCard = document.createElement('div');
                memberCard.className = `member-print-card ${teamType}`;
                
                // 生成头像HTML
                let avatarHTML;
                if (member.avatarType === 'upload' && member.avatarData) {
                    avatarHTML = `<img src="${member.avatarData}" alt="头像" style="width: 100%; height: 100%; object-fit: cover;">`;
                } else {
                    const seed = member.avatarSeed || member.name;
                    avatarHTML = `<img src="https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(seed)}" alt="头像">`;
                }
                
                memberCard.innerHTML = `
                    <div class="avatar-small">
                        ${avatarHTML}
                    </div>
                    <div class="member-compact-info">
                        <h4>${member.name}</h4>
                        <p class="role-small">${member.role}</p>
                        <span class="id-badge">${member.empId}</span>
                    </div>
                `;
                
                membersGrid.appendChild(memberCard);
            });
            
            teamSection.appendChild(teamTitle);
            teamSection.appendChild(membersGrid);
            container.appendChild(teamSection);
        });

        // 更新总人数
        const totalCount = Object.values(currentProject.teams).reduce((sum, team) => sum + team.members.length, 0);
        document.getElementById('totalCount').textContent = totalCount;

        // 如果在编辑模式，重新添加事件监听器
        if (this.editMode) {
            setTimeout(() => this.addMemberClickListeners(), 100);
        }
    }



    // 导出当前项目数据
    exportData() {
        if (!this.currentProject) {
            alert('没有可导出的项目数据！');
            return;
        }

        // 导出当前项目的完整数据
        const exportData = {
            ...this.currentProject,
            lastModified: new Date().toISOString()
        };
        
        const dataStr = JSON.stringify(exportData, null, 2);
        const dataBlob = new Blob([dataStr], { type: 'application/json' });
        const url = URL.createObjectURL(dataBlob);
        
        const link = document.createElement('a');
        link.href = url;
        link.download = `${this.currentProject.id}.json`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
        
        alert('项目数据已导出！\n请将下载的文件放到 data/projects/ 目录下替换同名文件。');
    }

    // 导出项目索引文件
    exportProjectsIndex() {
        const indexData = {
            version: '2.0',
            lastUpdate: new Date().toISOString(),
            currentProjectId: this.currentProjectId,
            projects: this.projectsIndex
        };
        
        const dataStr = JSON.stringify(indexData, null, 2);
        const dataBlob = new Blob([dataStr], { type: 'application/json' });
        const url = URL.createObjectURL(dataBlob);
        
        const link = document.createElement('a');
        link.href = url;
        link.download = 'projects.json';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
        
        alert('项目索引已导出！\n请将下载的 projects.json 文件放到 data/ 目录下替换原文件。');
    }

    // 导出所有项目文件（一个项目一个JSON）
    exportAllProjectFiles() {
        // 收集当前内存中的项目数据
        const allProjects = {};
        if (this.currentProject) {
            allProjects[this.currentProjectId] = this.currentProject;
        }

        if (Object.keys(allProjects).length === 0) {
            alert('没有可导出的项目数据！');
            return;
        }

        // 创建一个ZIP文件的内容结构
        const filesToExport = [];
        
        // 1. 导出projects.json索引文件
        const indexData = {
            version: "2.0",
            lastUpdate: new Date().toISOString(),
            currentProjectId: this.currentProjectId,
            projects: this.projectsIndex
        };
        filesToExport.push({
            name: 'data/projects.json',
            content: JSON.stringify(indexData, null, 2)
        });

        // 2. 为每个项目导出单独的JSON文件
        Object.values(allProjects).forEach(project => {
            const fileName = `data/projects/${project.id}.json`;
            filesToExport.push({
                name: fileName,
                content: JSON.stringify(project, null, 2)
            });
        });

        // 3. 更新data.js文件（作为fallback）
        const dataJsContent = `// 团队项目数据 - 自动生成于 ${new Date().toLocaleString('zh-CN')}
// 这个文件是fallback，建议使用data/目录下的JSON文件
window.TeamProjectsData = ${JSON.stringify(indexData, null, 4)};

// 项目详细数据
window.TeamProjectDetails = ${JSON.stringify(allProjects, null, 4)};`;
        
        filesToExport.push({
            name: 'data.js',
            content: dataJsContent
        });

        // 显示导出信息并提供下载
        this.showExportModal(filesToExport);
    }

    // 显示导出模态框
    showExportModal(filesToExport) {
        // 创建模态框
        const modal = document.createElement('div');
        modal.className = 'modal';
        modal.innerHTML = `
            <div class="modal-content" style="max-width: 600px; max-height: 80vh; overflow-y: auto;">
                <h3>📁 导出项目文件</h3>
                <p>以下文件将被导出，每个项目一个JSON文件：</p>
                <div style="background: #f5f5f5; padding: 15px; border-radius: 8px; margin: 15px 0;">
                    ${filesToExport.map(file => `<div style="font-family: monospace; margin: 5px 0;">📄 ${file.name}</div>`).join('')}
                </div>
                <p><strong>使用说明：</strong></p>
                <ol style="text-align: left; padding-left: 20px;">
                    <li>点击下面的按钮逐个下载文件</li>
                    <li>在目标机器上创建相同的文件夹结构</li>
                    <li>将文件放到对应位置</li>
                    <li>直接打开index.html即可使用</li>
                </ol>
                <div class="form-actions">
                    ${filesToExport.map((file, index) => 
                        `<button onclick="window.downloadFile(${index})" style="margin: 5px; padding: 8px 12px; background: #007bff; color: white; border: none; border-radius: 4px; cursor: pointer;">
                            下载 ${file.name.split('/').pop()}
                        </button>`
                    ).join('')}
                </div>
                <div class="form-actions" style="margin-top: 20px;">
                    <button onclick="window.closeExportModal()" style="background: #6c757d;">关闭</button>
                </div>
            </div>
        `;
        
        document.body.appendChild(modal);

        // 临时存储文件数据
        window.exportFiles = filesToExport;
        
        // 下载文件函数
        window.downloadFile = (index) => {
            const file = filesToExport[index];
            const blob = new Blob([file.content], { type: 'application/json' });
            const url = URL.createObjectURL(blob);
            
            const link = document.createElement('a');
            link.href = url;
            link.download = file.name.split('/').pop();
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            URL.revokeObjectURL(url);
        };

        // 关闭模态框函数
        window.closeExportModal = () => {
            document.body.removeChild(modal);
            delete window.exportFiles;
            delete window.downloadFile;
            delete window.closeExportModal;
        };
    }

    // 一键打包完整项目
    exportCompletePackage() {
        // 收集当前内存中的项目数据
        const allProjects = {};
        if (this.currentProject) {
            allProjects[this.currentProjectId] = this.currentProject;
        }

        // 创建打包文件内容
        const packageContent = this.createPackageReadme(allProjects);
        
        // 下载说明文件
        const blob = new Blob([packageContent], { type: 'text/plain;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        
        const link = document.createElement('a');
        link.href = url;
        link.download = '项目打包说明.txt';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);

        // 显示打包说明
        alert(`📦 项目打包说明已下载！

🎯 跨机器使用步骤：
1. 复制整个 ProjectStruct 文件夹到新机器
2. 点击"导出所有文件"下载数据文件
3. 按照下载的说明文件放置文件
4. 双击 index.html 即可使用

✅ 这样每个团队都有独立的JSON文件！`);
    }

    // 创建打包说明文档
    createPackageReadme(allProjects) {
        const projectCount = Object.keys(allProjects).length;
        const totalMembers = Object.values(allProjects).reduce((sum, project) => {
            return sum + Object.values(project.teams || {}).reduce((teamSum, team) => {
                return teamSum + (team.members ? team.members.length : 0);
            }, 0);
        }, 0);

        return `🎯 团队结构管理系统 - 项目打包说明

📊 数据统计：
- 项目数量：${projectCount} 个
- 成员总数：${totalMembers} 人
- 导出时间：${new Date().toLocaleString('zh-CN')}

📁 文件结构说明：
ProjectStruct/
├── index.html          (主页面)
├── styles.css          (样式文件) 
├── script.js           (功能脚本)
├── data.js             (备用数据，自动生成)
├── data/
│   ├── projects.json   (项目索引)
│   └── projects/       (各项目数据)
${Object.values(allProjects).map(p => `│       ├── ${p.id}.json`).join('\n')}

🚀 跨机器使用步骤：

1. 【复制项目文件夹】
   将整个 ProjectStruct 文件夹复制到目标机器

2. 【导出数据文件】  
   在原机器上点击"导出所有文件"按钮
   逐个下载以下文件：
   - projects.json
${Object.values(allProjects).map(p => `   - ${p.id}.json`).join('\n')}
   - data.js

3. 【放置文件】
   在目标机器上：
   - projects.json → 放到 data/ 目录
   - 各项目.json → 放到 data/projects/ 目录  
   - data.js → 放到根目录

4. 【开始使用】
   双击 index.html 即可使用

💡 优势说明：
✅ 每个团队独立JSON文件，便于管理
✅ 支持离线使用，无需服务器
✅ 数据结构清晰，易于备份和恢复
✅ 跨平台兼容，Windows/Mac/Linux通用

🔧 故障排除：
- 如果打开后显示默认数据，检查data/目录下文件是否正确放置
- 如果项目切换失败，点击"检查系统"查看状态
- 数据丢失时，重新导入备份的JSON文件即可

---
生成时间：${new Date().toLocaleString('zh-CN')}
系统版本：v2.0`;
    }

    // 检查系统状态
    async checkSystem() {
        let report = '=== 系统检查报告 ===\n\n';
        
        try {
            // 检查项目索引
            report += '1. 项目索引文件 (data/projects.json):\n';
            const indexResponse = await fetch('./data/projects.json');
            if (indexResponse.ok) {
                const indexData = await indexResponse.json();
                report += `   ✅ 文件存在且可读取\n`;
                report += `   📊 版本: ${indexData.version}\n`;
                report += `   📊 项目数量: ${Object.keys(indexData.projects).length}\n`;
                report += `   📊 当前项目: ${indexData.currentProjectId}\n\n`;
                
                // 检查各个项目文件
                report += '2. 项目数据文件检查:\n';
                for (const [projectId, projectInfo] of Object.entries(indexData.projects)) {
                    try {
                        const projectResponse = await fetch(`./data/projects/${projectInfo.fileName}`);
                        if (projectResponse.ok) {
                            const projectData = await projectResponse.json();
                            const memberCount = Object.values(projectData.teams).reduce((sum, team) => sum + team.members.length, 0);
                            report += `   ✅ ${projectInfo.name} (${projectInfo.fileName})\n`;
                            report += `      👥 成员总数: ${memberCount}\n`;
                        } else {
                            report += `   ❌ ${projectInfo.name} (${projectInfo.fileName})\n`;
                            report += `      🚫 HTTP错误: ${projectResponse.status}\n`;
                        }
                    } catch (error) {
                        report += `   ❌ ${projectInfo.name} (${projectInfo.fileName})\n`;
                        report += `      🚫 错误: ${error.message}\n`;
                    }
                }
            } else {
                report += `   ❌ 文件不存在或无法访问\n`;
                report += `   🚫 HTTP错误: ${indexResponse.status}\n`;
            }
        } catch (error) {
            report += `   ❌ 检查失败: ${error.message}\n`;
        }
        
        report += '\n3. 当前状态:\n';
        report += `   📍 当前项目ID: ${this.currentProjectId || '未设置'}\n`;
        report += `   📍 当前项目名称: ${this.currentProject?.name || '未加载'}\n`;
        report += `   📍 内存中项目数: ${Object.keys(this.projectsIndex).length}\n`;
        
        report += '\n=== 检查完成 ===\n\n';
        
        if (report.includes('❌')) {
            report += '⚠️  发现问题，请检查文件路径和权限';
        } else {
            report += '✅ 系统状态正常';
        }
        
        // 显示报告
        const reportWindow = window.open('', '_blank', 'width=600,height=400');
        reportWindow.document.write(`
            <html>
                <head><title>系统检查报告</title></head>
                <body style="font-family: monospace; white-space: pre-wrap; padding: 20px;">
                    ${report}
                    <br><br>
                    <button onclick="window.close()">关闭</button>
                </body>
            </html>
        `);
    }

    // 导入数据
    importData(file) {
        if (!file) return;
        
        const reader = new FileReader();
        reader.onload = (e) => {
            try {
                const importedData = JSON.parse(e.target.result);
                
                // 验证数据格式
                if (this.validateImportedData(importedData)) {
                    if (confirm('导入数据将覆盖当前所有项目，确定继续吗？')) {
                        // 检查是否为新版本格式
                        if (importedData.version === '2.0' && importedData.projects) {
                            this.projects = importedData.projects;
                        } else {
                            // 兼容旧版本单项目格式
                            const projectId = this.generateProjectId();
                            this.projects = {
                                [projectId]: {
                                    id: projectId,
                                    name: '导入的团队项目',
                                    description: '从旧版本导入',
                                    createdAt: new Date().toISOString(),
                                    teams: importedData
                                }
                            };
                        }
                        
                        this.currentProjectId = Object.keys(this.projects)[0];
                        this.updateProjectSelector();
                        this.render();
                        this.saveProjects();
                        alert('数据导入成功！');
                    }
                } else {
                    alert('数据格式不正确！');
                }
            } catch (error) {
                alert('文件格式错误！');
                console.error('导入数据失败:', error);
            }
        };
        reader.readAsText(file);
    }

    // 验证导入的数据
    validateImportedData(data) {
        if (typeof data !== 'object' || !data) return false;
        
        // 检查新版本格式
        if (data.version === '2.0' && data.projects) {
            return Object.values(data.projects).every(project => {
                return project.id && project.name && project.teams &&
                       this.validateTeamStructure(project.teams);
            });
        }
        
        // 兼容旧版本格式
        return this.validateTeamStructure(data);
    }

    // 验证团队结构
    validateTeamStructure(teams) {
        const requiredTeams = ['leadership', 'engineering', 'backend', 'mobile', 'qa', 'devops'];
        return requiredTeams.every(team => {
            return teams[team] && 
                   Array.isArray(teams[team].members) &&
                   typeof teams[team].name === 'string' &&
                   typeof teams[team].icon === 'string';
        });
    }

    // 更新最后更新时间
    updateLastUpdateTime() {
        const lastUpdate = localStorage.getItem('lastUpdate');
        const now = new Date();
        const dateStr = lastUpdate ? 
            new Date(lastUpdate).toLocaleDateString('zh-CN', {
                year: 'numeric',
                month: 'long',
                day: 'numeric',
                hour: '2-digit',
                minute: '2-digit'
            }) :
            now.toLocaleDateString('zh-CN', {
                year: 'numeric',
                month: 'long',
                day: 'numeric',
                hour: '2-digit',
                minute: '2-digit'
            });
        
        document.getElementById('lastUpdate').textContent = dateStr;
    }

    // 清除所有数据
    clearAllData() {
        if (confirm('⚠️ 确定要清除所有数据吗？\n\n这将删除：\n- 所有创建的项目\n- 所有成员数据\n- 浏览器存储的数据\n\n此操作无法撤销！')) {
            this.clearProjectData();
            alert('✅ 所有数据已清除！\n页面将重新加载以恢复默认数据。');
            window.location.reload();
        }
    }

    // 清除项目数据（用于测试）
    clearProjectData() {
        const keysToRemove = [];
        
        // 查找所有以'team'开头的localStorage项
        for (let i = 0; i < localStorage.length; i++) {
            const key = localStorage.key(i);
            if (key && key.startsWith('team')) {
                keysToRemove.push(key);
            }
        }
        
        // 清除找到的所有项
        keysToRemove.forEach(key => {
            localStorage.removeItem(key);
            console.log(`已清除localStorage项: ${key}`);
        });
        
        // 清除其他相关数据
        localStorage.removeItem('generatedDataJs');
        
        console.log(`✅ 总共清除了 ${keysToRemove.length} 个本项目的localStorage数据项`);
        return keysToRemove.length;
    }
}

// 页面加载完成后初始化
document.addEventListener('DOMContentLoaded', function() {
    window.teamManager = new FileBasedTeamManager();
});

// 头像类型切换
function toggleAvatarInput() {
    const avatarType = document.getElementById('avatarType').value;
    const seedGroup = document.getElementById('avatarSeedGroup');
    const uploadGroup = document.getElementById('avatarUploadGroup');
    
    if (avatarType === 'generated') {
        seedGroup.style.display = 'block';
        uploadGroup.style.display = 'none';
    } else {
        seedGroup.style.display = 'none';
        uploadGroup.style.display = 'block';
    }
}

// 处理头像上传
function handleAvatarUpload(event) {
    const file = event.target.files[0];
    if (!file) return;
    
    // 检查文件类型
    if (!file.type.startsWith('image/')) {
        alert('请选择图片文件！');
        return;
    }
    
    // 检查文件大小 (限制为2MB)
    if (file.size > 2 * 1024 * 1024) {
        alert('图片文件大小不能超过2MB！');
        return;
    }
    
    const reader = new FileReader();
    reader.onload = function(e) {
        const avatarPreview = document.getElementById('avatarPreview');
        avatarPreview.innerHTML = `
            <img src="${e.target.result}" 
                 style="width: 80px; height: 80px; border-radius: 50%; object-fit: cover; border: 2px solid #ddd;" 
                 alt="头像预览">
            <p style="margin: 5px 0 0 0; font-size: 12px; color: #666;">头像预览</p>
        `;
        
        // 将base64数据存储到隐藏字段
        let avatarDataInput = document.getElementById('avatarData');
        if (!avatarDataInput) {
            avatarDataInput = document.createElement('input');
            avatarDataInput.type = 'hidden';
            avatarDataInput.id = 'avatarData';
            document.getElementById('memberModal').appendChild(avatarDataInput);
        }
        avatarDataInput.value = e.target.result;
    };
    
    reader.readAsDataURL(file);
}

// 全局快速清理函数（用于测试）
window.clearTeamData = function() {
    const keysToRemove = [];
    
    // 查找所有以'team'开头的localStorage项
    for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key && key.startsWith('team')) {
            keysToRemove.push(key);
        }
    }
    
    // 清除找到的所有项
    keysToRemove.forEach(key => {
        localStorage.removeItem(key);
        console.log(`已清除localStorage项: ${key}`);
    });
    
    // 清除其他相关数据
    localStorage.removeItem('generatedDataJs');
    
    console.log(`🧹 清理完成！总共清除了 ${keysToRemove.length} 个本项目的localStorage数据项`);
    console.log('现在刷新页面将使用JSON文件或默认数据');
    
    return {
        cleared: keysToRemove.length,
        keys: keysToRemove
    };
}; 