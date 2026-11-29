# Scientific diagrams

The diagrams are conceptual illustrations of standard workflows and the directions I want to study.

| Figure | Interpretation | SVG |
| --- | --- | --- |
| Mathematics to applications | Mathematics supports model design and evaluation. Deep learning is one part of machine learning. | [Light](../assets/scientific/focus-light.svg) · [Dark](../assets/scientific/focus-dark.svg) |
| Supervised learning workflow | Fit trainable preprocessing on the training data. Use validation for choices and reserve a test set for final evaluation. | [Light](../assets/scientific/ml-pipeline-light.svg) · [Dark](../assets/scientific/ml-pipeline-dark.svg) |
| Feed-forward neural network | This schematic uses two fully connected hidden layers. Hidden units compute weighted combinations and apply nonlinear activations. | [Light](../assets/scientific/network-light.svg) · [Dark](../assets/scientific/network-dark.svg) |
| Reinforcement learning loop | The policy selects an action. The environment gives the next observation and reward. A learner may use experience to improve expected cumulative reward. | [Light](../assets/scientific/reinforcement-loop-light.svg) · [Dark](../assets/scientific/reinforcement-loop-dark.svg) |
| Learning and adaptation in games | Agent learning and player-model feedback can coexist. The feedback path can change world conditions independently of policy updates. | [Light](../assets/scientific/game-light.svg) · [Dark](../assets/scientific/game-dark.svg) |
| On-device personalization | Local features pass through inference with a trained model. Model training can take place offline. | [Light](../assets/scientific/mobile-light.svg) · [Dark](../assets/scientific/mobile-dark.svg) |
| Adaptive recommendations | Score and rank candidates from user signals. Evaluate later feedback for bias and reliability before updating. | [Light](../assets/scientific/recommendation-light.svg) · [Dark](../assets/scientific/recommendation-dark.svg) |
| Personal development iteration | Use evidence from evaluation to guide the next round of planning and implementation. | [Light](../assets/scientific/iteration-light.svg) · [Dark](../assets/scientific/iteration-dark.svg) |

References for the learning loop and the distinction between model training and device inference. [Sutton and Barto, Reinforcement Learning](https://incompleteideas.net/book/the-book-2nd.html) · [Google AI Edge, LiteRT](https://ai.google.dev/edge/litert)
