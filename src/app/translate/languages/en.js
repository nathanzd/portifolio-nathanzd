const messages = {
    en:{
        translations:{

            headerMenu:{
                projects:'Projects',
                experience:'Experience',
                skills:'Skills',
                resume:'Resume',
                contact:'Contact'
            },


            title:{
                developer:'Nathan Ferreira',
                office:'Data, automation and software'
            },


            workExperience:{
                title:'Experience',
                },
            profile: {
                "summary": "At Prosegur, I build BI solutions, business applications and mobile apps that help teams identify risks, prioritize action and track operational performance and contract profitability.",
                "education": "Computer Engineering · UNIVESP · 2024–2029",
                "jobs": [
                    {
                        "period": "10/2025 – Present",
                        "role": "Junior BI Analyst",
                        "company": "Grupo Prosegur",
                        "contributions": [
                            {
                                "title": "Business intelligence",
                                "text": "I combine operational, sales and financial data in Power BI. With relational models, Power Query and DAX measures, managers can compare costs, margins and NPS across clients and corporate groups. Historical trends and risk ratings help them decide which contracts need attention."
                            },
                            {
                                "title": "Applications and automation",
                                "text": "I build mobile apps in React Native and business applications in Power Apps. I centralized assessments by client and site in SharePoint and automated alerts for supervisors and workplace safety teams. With Dataverse and Power Automate, I standardized contract communications and follow-ups."
                            },
                            {
                                "title": "Data engineering and integration",
                                "text": "I automated data collection from business systems with Python, Selenium and APIs. I build ETL pipelines with Pandas and SQL to provide consistent data for BI teams and integrate Microsoft 365 services through Microsoft Graph."
                            },
                            {
                                "title": "Software and infrastructure",
                                "text": "I build APIs with FastAPI and PostgreSQL, design application infrastructure on Azure and automate releases through CI/CD pipelines."
                            }
                        ]
                    },
                    {
                        "period": "06/2025 – 10/2025",
                        "role": "Workforce Analyst · Sr.",
                        "company": "Grupo Prosegur",
                        "description": "I built Python ETL workflows and digitized internal processes with Power Platform."
                    },
                    {
                        "period": "03/2025 – 06/2025",
                        "role": "Workforce Analyst · Mid",
                        "company": "Grupo Prosegur",
                        "description": "I automated web data collection with Python and built tools for operations teams."
                    },
                    {
                        "period": "06/2024 – 03/2025",
                        "role": "Workforce Analyst · Jr.",
                        "company": "Grupo Prosegur",
                        "description": "I built Power BI dashboards and automated recurring tasks with Python."
                    },
                    {
                        "period": "06/2022 – 02/2023",
                        "role": "E-commerce Analyst",
                        "company": "NATIVEG",
                        "description": "I implemented the store with Shopify Liquid, integrated checkout via API and set up billing and logistics in Bling ERP."
                    }
                ],
                "skills": [
                    "Data and BI",
                    "Automation and integration",
                    "Backend and cloud",
                    "Web and mobile"
                ]
            },
            skill:{
                title:'Skills',
                programmingLanguages:{
                    title:'Programming languages',
                    javascript:{
                        title:'JavaScript ES6+',
                        description:'Essential programming language for web development and interactive applications.'
                    },
                    typescript:{
                        title:'Typescript',
                        description:'Typed JavaScript extension for secure and scalable development.'
                    },
                    python:{
                        title:'Python',
                        description:'High-level programming language known for its simplicity and versatility in various applications.'
                    }
                },
                frameworks:{
                    title:'Frameworks',
                    reactjs:{
                        title:'ReactJS',
                        description:'Creating interactive and reactive user interfaces with the power of JavaScript and componentization.',
                    },
                    nodejs:{
                        title:'NodeJS',
                        description:'Development of scalable, event-driven applications using server-side JavaScript.'
                    },
                    expressjs:{
                        title:'ExpressJS',
                        description:'Creation of robust and flexible web applications using a minimalist and highly customizable framework for Node.js.'
                    }
                },
                databases:{
                    title:'Databases',
                    mysql:{
                        title:'MySQL',
                        description:'Widely used relational database management system known for its reliability and performance in large-scale applications.'
                    },
                    sqlite:{
                        title:'SQlite3',
                        description:'Lightweight, embedded database suitable for small to medium applications, with ACID transaction support and easy integration.'
                    },
                    mongodb:{
                        title:'MongoDB',
                        description:'Scalable document-based NoSQL database for flexible data storage.'
                    }
                }
            },

            contact:{
                title:'Contact',
                description:'Get in touch by filling out the contact form or through the social networks listed below.',
                contactForm:{
                    name:'Name',
                    email:'Contact email',
                    phone:'Contact number',
                    subject:'Subject',
                    message:'Message',
                    submit:'Submit'


                }
            },

            nightMode:'Dark Mode',
            commingSoon:'Coming Soon'
                
            

        }
    }
}

export { messages }
