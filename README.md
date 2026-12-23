[![CI/CD](https://github.com/augustocristian/giise2ebench-st-climanuvem/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/augustocristian/giise2ebench-st-climanuvem/actions/workflows/ci.yml)
[![Quality Gate Status](https://sonarcloud.io/api/project_badges/measure?project=augustocristian_giise2ebench-st-climanuvem&metric=alert_status)](https://sonarcloud.io/project/overview?id=augustocristian_giise2ebench-st-climanuvem)

# GIISE2EBench: ClimaNuvem E2E test suite

<p align="center"><img src="img/hero-climanuvem.svg" alt="ClimaNuvem home screen (guest session) with quick actions Analyze Image, History and Log Out, shown in a desktop browser and on a phone" width="900"/></p>

ClimaNuvem is a mobile application that analyses cloud photographs and generates a short-term local weather forecast.
ClimaNuvem is built with an Expo and React Native, FastAPI, Firebase authentication, PostgreSQL and Ollama stack. The
system under test is committed in [`sut/`](sut).

The benchmark is composed of four test suites, the Java + Selenium one and three migrations to different combinations of
programming languages and E2E test frameworks. The test suite has both API and UI tests, covering functionalities such
as the registration and login, the profile and the image analysis.

The four test suites cover the **3 requirements**; the relationship between the test cases and the requirements that they
cover is described in the [coverage matrix](docs/coverage-matrix.md).

## Cite us

### E2E benchmark

If you use this benchmark, please cite it as below (the same metadata is in [`CITATION.cff`](CITATION.cff)):

> Augusto, C., et al. (TODO: year). *TODO: article title*. TODO: journal, TODO: volume(TODO: issue), TODO: pages. https://doi.org/TODO

```bibtex
@article{TODO_AugustoE2EBenchmark,
  author  = {Augusto, Cristian and TODO},
  title   = {TODO},
  journal = {TODO},
  year    = {TODO},
  volume  = {TODO},
  number  = {TODO},
  pages   = {TODO},
  doi     = {TODO}
}
```

> TODO: placeholder until the article is published; replace every `TODO` field (authors, title, venue, year, DOI).

### System under test (ClimaNuvem)

The SUT is cited as defined in [`sut/CITATION.cff`](sut/CITATION.cff):

> Uria Navarro, F., Augusto, C., Gallego Becerra, M. Á., & Pérez Vellarino, T. (2026). *ClimaNuvem* (version 1.0.0) [Computer software]. https://github.com/uo289165/epi-climanuvem

```bibtex
@software{UriaNavarro2026ClimaNuvem,
  author  = {Uria Navarro, Fernando and Augusto, Cristian and Gallego Becerra, Miguel Ángel and Pérez Vellarino, Tomás},
  title   = {{ClimaNuvem}},
  version = {1.0.0},
  year    = {2026},
  url     = {https://github.com/uo289165/epi-climanuvem},
  license = {MIT}
}
```

---

<p align="center">
  <a href="https://giis.uniovi.es/"><img src="img/giis-footer.svg" alt="GIIS - Software Engineering Research Group, University of Oviedo" height="28"/></a>
</p>
