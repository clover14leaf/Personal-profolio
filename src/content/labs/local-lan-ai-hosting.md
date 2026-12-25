![Lab Figure 1](images/local-lan-ai-hosting/image1.png)

![Lab Figure 2](images/local-lan-ai-hosting/image2.jpeg)

Hosting AI Locally on the network

By Caleb Lee

Purpose:

The purpose of this lab is to run an AI model on personal devices and host it on a private network, which gives great control over your AI. Running AI on your personal device also protects privacy by preventing personal data being collected by third-party services, and it eliminates the need to pay for tokens or subscription fees. Additionally, it enables you to customize your AI into the form you need.

Background Information:

General AI background:

Artificial Intelligence (Ai) is a branch of computer science that focuses on creating systems that could do things of human intelligence. The tasks AI perform includes learning from data, pattern recognition, solving problems and generating new content. It is used in vast areas, such as education, healthcare, robotics, and software development. Nowadays, Ai systems use a technique called machine learning to identify patterns and predict the result, its pattern recognition skills are ahead of human intelligence. As AI technology continues to develop. It is now increasingly easy to access these systems online or directly run them on personal computers.

Large Language Models (LLMs):

There are several types of Ai models and training techniques, one of type is the Large Language Model, which is an AI model trained on large amount of data and text, to perform and generate human-like responses. They can assist and complete tasks such as answer and respond, summarizing text, writing code, and problem solving. During training, they learn patterns and connections of language, which allows them to generate responses to questions. Some LLMs are provided online through third party services, while others can be downloaded and run locally on personal devices. Local Models offer users privacy and great control over their configurations and data, with the cons of hardware limitations and capabilities of models.

Ollama:

Ollama is an open-source software platform that allows users to download, run, and manage LLMs on their personal devices. It runs the AI locally by providing API (Application Programming Interface) and command-line interface which applications could use to interact with the AI models. Various types of models such as Llama, DeepSeek, Gemma, and Claude Code are supported based on user needs. Ollama processes the steps of loading models and generating responses, which eliminates the need to build an AI entirely from scratch. Due to its increasing consumption of processing power, it could be run in Docker and configured to use GPUs to improve its performance. In conclusion, Users could run local models on Ollama for greater control over there AI and exclude the need of external AI services.

Docker:

Docker is an open-source software platform that allows applications to run in isolated environments called containers. Docker makes running LLMs easier by reducing the steps needed for installation and managing software that operates the AI system. Instead of manually configuring dependency among different applications, Docker enable users to run preconfigured containers that already have settings to communicate with each other. The containers also organize the overall system, making it easier to maintain. Additionally, Docker provides access to a compatible GPU, which supports and accelerates AI model responses. Docker is simply a tool that makes building, maintaining, and managing Ai environment easier.

Open WebUI:

Open WebUI is a web-interface that lets users interact with LLMs through browsers. It creates a graphic interface that users could use to interact with models without the need to type commands. Open WebUI could be connected to Ollama downloaded models through docker, it provides chat interfaces users could use more easily, including the capabilities to upload pictures and create multiple chat browsers with it. It also allows multiple devices on the same network to access AI through browsers without the need to set up AI on each device. Using Ollama, Docker and Open WebUI, we can run an AI model locally that is easy to configure and manage.

Lab Summary:

In this Lab, I first downloaded the Ollama app through its official website online and tested if it worked by the cmd. Next, I downloaded the docker app and downloaded the Ollama image into the docker app. Then, I went on Open WebUI’s website and set up an account on it. After that ran the command according to the website and created a web for the AI-model used. Last, I checked the Ip address on my setup pc and used it to open the Web UI on my phone that is on the same network.

Steps for the Lab:

Step 1: Search on a web browser “Ollama download” and copy the installation commands to Windows PowerShell and wait for it to install.

![Lab Figure 3](images/local-lan-ai-hosting/image3.png)

![Lab Figure 4](images/local-lan-ai-hosting/image4.png)

Step 2:

Restart the power shell tab and enter the command ollama

![Lab Figure 5](images/local-lan-ai-hosting/image5.png)

Step 3: Choose your desired model and launch it (I use Claude Code), trust the folder in the next response. The PowerShell tab turns into an interface of the AI model.

![Lab Figure 6](images/local-lan-ai-hosting/image6.png)

Step 4: Open a new PowerShell window and down WSL2 using wsl –install

![Lab Figure 7](images/local-lan-ai-hosting/image7.png)

Step 5: Get into Turn Windows features on and off and ensure HyperV and Virtual Machine Platform are enabled.

![Lab Figure 8](images/local-lan-ai-hosting/image8.png)

![Lab Figure 9](images/local-lan-ai-hosting/image9.png)

Step 6: Search “docker download Windows” in a browser tab and download the x86_64 one.

![Lab Figure 10](images/local-lan-ai-hosting/image10.png)

Step 5: Sign in with an account. Get into the AI tab in settings and Enable Docker Model Runner, apply the new settings.

![Lab Figure 11](images/local-lan-ai-hosting/image11.png)

Step 6:

Search “Ollama Docker GPU” in a browser and click into eh website with “Ollama is now available as an official Docker image”

![Lab Figure 12](images/local-lan-ai-hosting/image12.png)

Then you scroll down to the GPU setting and copy the command: docker run -d --gpus=all -v ollama:/root/.ollama -p 11434:11434 --name ollama ollama/ollama

![Lab Figure 13](images/local-lan-ai-hosting/image13.png)

Step 7:

Next scroll up and Press the Models button:

![Lab Figure 14](images/local-lan-ai-hosting/image14.png)

And choose the model you want to use which I used gemma4 and click into it:

![Lab Figure 15](images/local-lan-ai-hosting/image15.png)

Step 8:

Scroll down and choose the version your using, I chose gemma4:26b:

![Lab Figure 16](images/local-lan-ai-hosting/image16.png)

Step 9:

Click into it and run the command you got in PowerShell, ending up with the picture below and an interface you could type.

![Lab Figure 17](images/local-lan-ai-hosting/image17.png)

![Lab Figure 18](images/local-lan-ai-hosting/image18.png)

Step 10: Search Open WebUI on a browser and click the Getting Started tab and click the home key on the upper left corner.

![Lab Figure 19](images/local-lan-ai-hosting/image19.png)

![Lab Figure 20](images/local-lan-ai-hosting/image20.png)

Step 11:

Scroll down and copy the command under Quick start, run it in PowerShell, and wait for it to finish pulling.

![Lab Figure 21](images/local-lan-ai-hosting/image21.png)

Step 12:

Click the http://localhost:3000/ link under it and either create an account or sign in.

![Lab Figure 22](images/local-lan-ai-hosting/image22.png)

Step 13: The WebUI interface then shows up and type in anything to make sure it is functioning properly.

![Lab Figure 23](images/local-lan-ai-hosting/image23.png)

Step 14: Check the docker app containers, and check if you are on the desired Wi-Fi network, examine your device’s Ip address. Use the Ip address with :3000 in another device’s web browser and test if it works.

![Lab Figure 24](images/local-lan-ai-hosting/image24.png)

![Lab Figure 25](images/local-lan-ai-hosting/image25.png)

![Lab Figure 26](images/local-lan-ai-hosting/image26.jpeg)

Problems and Solutions We Had during Lab:

The first issue that came up is that the docker desktop app keeps failing to launch and run containers, I struggled a bit on searching through potential problems and found out it’s the virtualization feature not turned on. So, I went into command prompt and entered the command to download WSL, and I also enabled HyperV on my device. After restarting my device, docker successfully runs containers. Another problem I faced is hosting it on the private network on and interface, I had no clue how to do it. So, I searched online and found the Open WebUI app, and followed the steps for configurations, and it worked. The last major problem I faced was the lack of information at the start, where we were told to set up an AI through Ollama on Docker, and it was confusing because I didn’t know any of them. By knowing nothing about setup of AI models on my computer, I had to search them up online to learn about their functions, and how I would use them. This brought me to another problem, where I stumbled to launch the AI, which I used on the docker instead of a web page. Nonetheless it was fixed through OpenWeb UI and the lab after all did not have a lot of problems.

Conclusion:

This lab successfully demonstrates how to run an AI model on your personal device and access it through a web interface. It provided me the experience and skills to install and run an Ai model locally, through a container app that could be used to host multiple AI models in web interfaces at the same time. Another thing I learned through the lab is that the AI models running on local networks consume a gigantic amount of ram and GPU usage, which is a limitation of running it locally on weaker devices. Ultimately, I learned how to host an AI application on the local network that would protect my privacy, instead of using the AI applications running by services online.
