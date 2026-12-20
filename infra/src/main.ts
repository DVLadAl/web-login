import './styles.css';
import { initEasterEgg, initSnowfall } from './effects';
import { initForm } from './form';

function init(): void {
    initSnowfall();
    initForm();
    initEasterEgg();
}

init();
