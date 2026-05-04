from flask import Flask, request, jsonify
from flask_cors import CORS
import random
import math
import uuid

app = Flask(__name__)
CORS(app)

# ─────────────────────────────────────────────
#  Agent SIR
# ─────────────────────────────────────────────
class Agent:
    def __init__(self, agent_id, x, y, state="S"):
        self.id = agent_id
        self.x = x
        self.y = y
        self.state = state          # S, I, R
        self.infection_time = 0     # steps since infected
        self.vx = random.uniform(-1, 1)
        self.vy = random.uniform(-1, 1)

    def to_dict(self):
        return {
            "id": self.id,
            "x": round(self.x, 2),
            "y": round(self.y, 2),
            "state": self.state,
            "infection_time": self.infection_time,
        }


# ─────────────────────────────────────────────
#  Simulation SIR Multi-Agents
# ─────────────────────────────────────────────
class SIRSimulation:
    def __init__(self, params):
        self.width = params.get("width", 600)
        self.height = params.get("height", 400)
        self.num_agents = params.get("num_agents", 100)
        self.beta = params.get("beta", 0.3)          # taux de transmission
        self.gamma = params.get("gamma", 0.05)        # taux de guérison
        self.contact_radius = params.get("contact_radius", 15)
        self.initial_infected = params.get("initial_infected", 3)
        self.speed = params.get("speed", 2.0)
        self.step = 0
        self.history = []           # [(S, I, R)] par step
        self.agents = self._init_agents()

    def _init_agents(self):
        agents = []
        for i in range(self.num_agents):
            x = random.uniform(10, self.width - 10)
            y = random.uniform(10, self.height - 10)
            state = "I" if i < self.initial_infected else "S"
            a = Agent(str(i), x, y, state)
            agents.append(a)
        return agents

    def _move(self, agent):
        # Mouvement aléatoire avec rebond sur les bords
        agent.x += agent.vx * self.speed
        agent.y += agent.vy * self.speed

        if agent.x <= 5 or agent.x >= self.width - 5:
            agent.vx *= -1
            agent.x = max(5, min(self.width - 5, agent.x))
        if agent.y <= 5 or agent.y >= self.height - 5:
            agent.vy *= -1
            agent.y = max(5, min(self.height - 5, agent.y))

        # Perturbation aléatoire légère
        agent.vx += random.uniform(-0.1, 0.1)
        agent.vy += random.uniform(-0.1, 0.1)

        # Normaliser la vitesse
        speed = math.sqrt(agent.vx**2 + agent.vy**2)
        if speed > 0:
            agent.vx /= speed
            agent.vy /= speed

    def _distance(self, a1, a2):
        return math.sqrt((a1.x - a2.x)**2 + (a1.y - a2.y)**2)

    def tick(self):
        """Avancer d'un pas de temps"""
        newly_infected = []
        newly_recovered = []

        for agent in self.agents:
            self._move(agent)

        # Contamination par contact
        infected_agents = [a for a in self.agents if a.state == "I"]
        susceptible_agents = [a for a in self.agents if a.state == "S"]

        for s_agent in susceptible_agents:
            for i_agent in infected_agents:
                dist = self._distance(s_agent, i_agent)
                if dist <= self.contact_radius:
                    if random.random() < self.beta:
                        newly_infected.append(s_agent)
                        break

        # Guérison
        for agent in infected_agents:
            agent.infection_time += 1
            if random.random() < self.gamma:
                newly_recovered.append(agent)

        for a in newly_infected:
            a.state = "I"
            a.infection_time = 0

        for a in newly_recovered:
            a.state = "R"

        self.step += 1

        # Compter les états
        counts = self.get_counts()
        self.history.append(counts)
        return counts

    def get_counts(self):
        s = sum(1 for a in self.agents if a.state == "S")
        i = sum(1 for a in self.agents if a.state == "I")
        r = sum(1 for a in self.agents if a.state == "R")
        return {"step": self.step, "S": s, "I": i, "R": r}

    def get_state(self):
        counts = self.get_counts()
        return {
            "step": self.step,
            "agents": [a.to_dict() for a in self.agents],
            "counts": counts,
            "history": self.history[-200:],  # 200 derniers points
            "finished": counts["I"] == 0 and self.step > 0,
        }


# ─────────────────────────────────────────────
#  Sessions de simulation en mémoire
# ─────────────────────────────────────────────
simulations = {}


@app.route("/api/simulation/create", methods=["POST"])
def create_simulation():
    data = request.get_json() or {}
    sim_id = str(uuid.uuid4())[:8]
    simulations[sim_id] = SIRSimulation(data)
    state = simulations[sim_id].get_state()
    state["sim_id"] = sim_id
    return jsonify(state)


@app.route("/api/simulation/<sim_id>/tick", methods=["POST"])
def tick_simulation(sim_id):
    if sim_id not in simulations:
        return jsonify({"error": "Simulation not found"}), 404
    sim = simulations[sim_id]
    data = request.get_json() or {}
    steps = data.get("steps", 1)
    for _ in range(steps):
        sim.tick()
        if sim.get_counts()["I"] == 0:
            break
    return jsonify(sim.get_state())


@app.route("/api/simulation/<sim_id>/state", methods=["GET"])
def get_state(sim_id):
    if sim_id not in simulations:
        return jsonify({"error": "Simulation not found"}), 404
    return jsonify(simulations[sim_id].get_state())


@app.route("/api/simulation/<sim_id>/reset", methods=["POST"])
def reset_simulation(sim_id):
    if sim_id not in simulations:
        return jsonify({"error": "Simulation not found"}), 404
    data = request.get_json() or {}
    simulations[sim_id] = SIRSimulation(data)
    state = simulations[sim_id].get_state()
    state["sim_id"] = sim_id
    return jsonify(state)


@app.route("/api/health", methods=["GET"])
def health():
    return jsonify({"status": "ok"})


if __name__ == "__main__":
    app.run(debug=True, port=5000)