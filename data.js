// 团队项目数据
window.TeamProjectsData = {
    version: "2.0",
    lastUpdate: "2024-01-01T00:00:00.000Z",
    currentProjectId: "project_default_001",
    projects: {
        "project_default_001": {
            id: "project_default_001",
            name: "IT项目团队结构",
            description: "默认团队项目",
            createdAt: "2024-01-01T00:00:00.000Z",
            fileName: "project_default_001.json"
        }
    }
};

// 项目详细数据
window.TeamProjectDetails = {
    "project_default_001": {
        id: "project_default_001",
        name: "IT项目团队结构",
        description: "默认团队项目",
        createdAt: "2024-01-01T00:00:00.000Z",
        lastModified: "2024-01-01T00:00:00.000Z",
        teams: {
            leadership: {
                name: "领导层",
                icon: "fas fa-crown",
                members: [
                    {
                        name: "Rajesh Kumar",
                        role: "Product Owner",
                        empId: "EMP001",
                        avatarSeed: "Rajesh"
                    },
                    {
                        name: "Priya Sharma",
                        role: "Squad Leader",
                        empId: "EMP002",
                        avatarSeed: "Priya"
                    }
                ]
            },
            engineering: {
                name: "工程团队",
                icon: "fas fa-code",
                members: [
                    {
                        name: "Arjun Patel",
                        role: "Engine Leader",
                        empId: "EMP003",
                        avatarSeed: "Arjun"
                    },
                    {
                        name: "Deepak Singh",
                        role: "Chapter Leader",
                        empId: "EMP004",
                        avatarSeed: "Deepak"
                    }
                ]
            },
            backend: {
                name: "后端开发",
                icon: "fas fa-server",
                members: [
                    {
                        name: "Vikram Reddy",
                        role: "Backend Dev",
                        empId: "EMP005",
                        avatarSeed: "Vikram"
                    },
                    {
                        name: "Suresh Kumar",
                        role: "GraphQL Dev",
                        empId: "EMP006",
                        avatarSeed: "Suresh"
                    },
                    {
                        name: "Ankit Gupta",
                        role: "API Developer",
                        empId: "EMP007",
                        avatarSeed: "Ankit"
                    }
                ]
            },
            mobile: {
                name: "移动开发",
                icon: "fas fa-mobile-alt",
                members: [
                    {
                        name: "Rohit Jain",
                        role: "iOS Developer",
                        empId: "EMP008",
                        avatarSeed: "Rohit"
                    },
                    {
                        name: "Kiran Verma",
                        role: "Android Dev",
                        empId: "EMP009",
                        avatarSeed: "Kiran"
                    },
                    {
                        name: "Neha Agarwal",
                        role: "Mobile UI/UX",
                        empId: "EMP010",
                        avatarSeed: "Neha"
                    }
                ]
            },
            qa: {
                name: "质量保证",
                icon: "fas fa-bug",
                members: [
                    {
                        name: "Sanjay Mehta",
                        role: "QE Lead",
                        empId: "EMP011",
                        avatarSeed: "Sanjay"
                    },
                    {
                        name: "Pooja Nair",
                        role: "Test Engineer",
                        empId: "EMP012",
                        avatarSeed: "Pooja"
                    },
                    {
                        name: "Manish Yadav",
                        role: "Automation QE",
                        empId: "EMP013",
                        avatarSeed: "Manish"
                    }
                ]
            },
            devops: {
                name: "DevOps",
                icon: "fas fa-cogs",
                members: [
                    {
                        name: "Ravi Chandra",
                        role: "DevOps Engineer",
                        empId: "EMP014",
                        avatarSeed: "Ravi"
                    },
                    {
                        name: "Amit Kumar",
                        role: "Cloud Engineer",
                        empId: "EMP015",
                        avatarSeed: "Amit"
                    }
                ]
            }
        }
    }
}; 